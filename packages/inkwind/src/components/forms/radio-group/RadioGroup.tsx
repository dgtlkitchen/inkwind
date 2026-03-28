import { useInput } from "ink"
import { useEffect, useId, useRef, useTransition } from "react"
import { formatError } from "../../../errors/format.ts"
import { createCollectionId } from "../../../foundation/ids.ts"
import { Stack } from "../../../primitives/stack/Stack.tsx"
import { Text } from "../../../primitives/text/Text.tsx"
import { useFocusState, useInkwindRuntime } from "../../../runtime/provider/hooks.ts"
import {
	handleVerticalNavigation,
	resolveCollectionSelectionId,
	syncCollection
} from "../../shared/collections.ts"
import { runRadioGroupChange } from "./errors.ts"
import type { RadioGroupProps } from "./types.ts"

function resolveItems(items: RadioGroupProps["items"]) {
	return items.map((item) => ({
		disabled: item.disabled,
		id: item.id,
		label: item.label
	}))
}

function resolveRadioColor(disabled: boolean | undefined, selected: boolean) {
	if (disabled) {
		return "textMuted"
	}

	if (selected) {
		return "accent"
	}

	return "text"
}

function reportRadioGroupError(error: Parameters<typeof formatError>[0]) {
	process.stderr.write(`${formatError(error)}\n`)
}

function notifyRadioGroupChange(id: string | undefined, onChange: RadioGroupProps["onChange"]) {
	runRadioGroupChange(onChange, id).match(
		() => undefined,
		(error) => {
			reportRadioGroupError(error)
		}
	)
}

function useRadioGroupBindings({
	active,
	collectionId,
	focusSelectedId,
	onChange,
	runtime,
	startTransition,
	value
}: {
	readonly active: boolean
	readonly collectionId: string
	readonly focusSelectedId: string | undefined
	readonly onChange: RadioGroupProps["onChange"]
	readonly runtime: ReturnType<typeof useInkwindRuntime>
	readonly startTransition: ReturnType<typeof useTransition>[1]
	readonly value: RadioGroupProps["value"]
}) {
	useInput(
		(input, key) => {
			handleVerticalNavigation(active, collectionId, key, runtime)
			if (!(active && (key.return || input === " ") && focusSelectedId)) {
				return
			}

			if (value === undefined) {
				startTransition(() => {
					runtime.setSelection(collectionId, focusSelectedId)
				})
				return
			}

			notifyRadioGroupChange(focusSelectedId, onChange)
		},
		{
			isActive: active
		}
	)
}

function useRadioGroupSelectionEffect({
	focusSelectedId,
	onChange,
	value
}: {
	readonly focusSelectedId: string | undefined
	readonly onChange: RadioGroupProps["onChange"]
	readonly value: RadioGroupProps["value"]
}) {
	const hasSelectionEffectRun = useRef(false)

	useEffect(() => {
		if (value !== undefined) {
			return
		}

		if (!hasSelectionEffectRun.current) {
			if (focusSelectedId) {
				hasSelectionEffectRun.current = true
			}

			return
		}

		notifyRadioGroupChange(focusSelectedId, onChange)
	}, [
		focusSelectedId,
		onChange,
		value
	])
}

function RadioOptions({
	items,
	selectedId
}: {
	readonly items: RadioGroupProps["items"]
	readonly selectedId: string | undefined
}) {
	return items.map((item) => {
		const selected = item.id === selectedId
		return (
			<Stack key={item.id}>
				<Text
					style={{
						color: resolveRadioColor(item.disabled, selected)
					}}>
					{selected ? "(●)" : "( )"} {item.label}
				</Text>
				{item.description ? (
					<Text
						style={{
							color: "textMuted"
						}}>
						{item.description}
					</Text>
				) : null}
			</Stack>
		)
	})
}

export function RadioGroup({
	active = true,
	defaultValue,
	items,
	onChange,
	style,
	value
}: RadioGroupProps) {
	const runtime = useInkwindRuntime()
	const collectionId = useRef(createCollectionId("radio-group", useId())).current
	const focusState = useFocusState(collectionId)
	const [, startTransition] = useTransition()
	const selectedId = resolveCollectionSelectionId(
		items,
		value ?? focusState.selectedId ?? defaultValue
	)

	useEffect(() => {
		syncCollection(runtime, collectionId, resolveItems(items), selectedId)
	}, [
		collectionId,
		items,
		runtime,
		selectedId
	])

	useRadioGroupSelectionEffect({
		focusSelectedId: focusState.selectedId,
		onChange,
		value
	})

	useRadioGroupBindings({
		active,
		collectionId,
		focusSelectedId: focusState.selectedId,
		onChange,
		runtime,
		startTransition,
		value
	})

	return (
		<Stack
			style={{
				...style,
				gap: "1"
			}}>
			<RadioOptions
				items={items}
				selectedId={selectedId}
			/>
		</Stack>
	)
}
