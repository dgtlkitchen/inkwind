import { useEffect, useId, useRef, useState, useTransition } from "react"
import { createCollectionId } from "../../../foundation/ids.ts"
import { Box } from "../../../primitives/box/Box.tsx"
import { Stack } from "../../../primitives/stack/Stack.tsx"
import { Text } from "../../../primitives/text/Text.tsx"
import { useFocusState, useInkwindRuntime } from "../../../runtime/provider/hooks.ts"
import { resolveCollectionSelectionId, syncCollection } from "../../shared/collections.ts"
import { useSelectBindings } from "./bindings.ts"
import type { PendingSelect } from "./selection.ts"
import type { SelectProps } from "./types.ts"

function resolveItems(options: SelectProps["options"]) {
	return options.map((option) => ({
		disabled: option.disabled,
		id: option.id,
		label: option.label
	}))
}

function useSelectState({
	defaultValue,
	options,
	value
}: Pick<SelectProps, "defaultValue" | "options" | "value">) {
	const initialSelectedId = resolveCollectionSelectionId(options, value ?? defaultValue)
	const [internalSelectedId, setInternalSelectedId] = useState(initialSelectedId)
	const [open, setOpen] = useState(false)
	const [, startTransition] = useTransition()
	const committedSelectedIdRef = useRef(initialSelectedId)
	const nextSubmissionIdRef = useRef(0)
	const pendingSelectionsRef = useRef<PendingSelect[]>([])
	const selectedId = resolveCollectionSelectionId(
		options,
		value ?? internalSelectedId ?? defaultValue
	)

	useEffect(() => {
		if (value !== undefined) {
			committedSelectedIdRef.current = selectedId
			pendingSelectionsRef.current = []
			setInternalSelectedId(selectedId)
			return
		}

		if (pendingSelectionsRef.current.length > 0) {
			return
		}

		committedSelectedIdRef.current = selectedId
		setInternalSelectedId(selectedId)
	}, [
		selectedId,
		value
	])

	return {
		committedSelectedIdRef,
		nextSubmissionIdRef,
		open,
		pendingSelectionsRef,
		selectedId,
		setInternalSelectedId,
		setOpen,
		startTransition
	}
}

function useSelectCollectionSync({
	collectionId,
	options,
	runtime,
	selectedId
}: {
	readonly collectionId: string
	readonly options: SelectProps["options"]
	readonly runtime: ReturnType<typeof useInkwindRuntime>
	readonly selectedId: string | undefined
}) {
	useEffect(() => {
		syncCollection(runtime, collectionId, resolveItems(options), selectedId)
	}, [
		collectionId,
		options,
		runtime,
		selectedId
	])
}

function SelectOptions({
	focusedId,
	options
}: {
	readonly focusedId: string | undefined
	readonly options: SelectProps["options"]
}) {
	return (
		<Stack
			style={{
				gap: "1"
			}}>
			{options.map((option) => {
				const highlighted = option.id === focusedId
				return (
					<Box
						key={option.id}
						style={{
							background: highlighted ? "accent" : "canvas",
							paddingX: "1"
						}}>
						<Stack
							style={{
								gap: "1"
							}}>
							<Text
								style={{
									color: highlighted ? "accentContrast" : "text"
								}}>
								{option.label}
							</Text>
							{option.description ? (
								<Text
									style={{
										color: highlighted ? "accentContrast" : "textMuted"
									}}>
									{option.description}
								</Text>
							) : null}
						</Stack>
					</Box>
				)
			})}
		</Stack>
	)
}

function SelectView({
	focusedId,
	open,
	options,
	placeholder,
	selectedLabel,
	style
}: {
	readonly focusedId: string | undefined
	readonly open: boolean
	readonly options: SelectProps["options"]
	readonly placeholder: string
	readonly selectedLabel: string | undefined
	readonly style: SelectProps["style"]
}) {
	return (
		<Stack
			style={{
				gap: "1"
			}}>
			<Box
				style={{
					...style,
					border: {
						color: open ? "focus" : "border",
						style: "single"
					},
					paddingX: "1",
					paddingY: "1"
				}}>
				<Text>{selectedLabel ?? placeholder}</Text>
			</Box>
			{open ? (
				<SelectOptions
					focusedId={focusedId}
					options={options}
				/>
			) : null}
		</Stack>
	)
}

export function Select({
	active = true,
	defaultValue,
	onChange,
	options,
	placeholder = "Select an option",
	style,
	value
}: SelectProps) {
	const runtime = useInkwindRuntime()
	const collectionId = useRef(createCollectionId("select", useId())).current
	const focusState = useFocusState(collectionId)
	const {
		committedSelectedIdRef,
		nextSubmissionIdRef,
		open,
		pendingSelectionsRef,
		selectedId,
		setInternalSelectedId,
		setOpen,
		startTransition
	} = useSelectState({
		defaultValue,
		options,
		value
	})
	const selectedLabel = options.find((option) => option.id === selectedId)?.label

	useSelectCollectionSync({
		collectionId,
		options,
		runtime,
		selectedId
	})

	useSelectBindings({
		active,
		collectionId,
		committedSelectedIdRef,
		focusSelectedId: focusState.selectedId,
		nextSubmissionIdRef,
		onChange,
		open,
		pendingSelectionsRef,
		runtime,
		selectedId,
		setInternalSelectedId,
		setOpen,
		startTransition
	})

	return (
		<SelectView
			focusedId={focusState.selectedId ?? selectedId}
			open={open}
			options={options}
			placeholder={placeholder}
			selectedLabel={selectedLabel}
			style={style}
		/>
	)
}
