import { useInput } from "ink"
import { type ReactNode, useEffect, useId, useRef } from "react"
import { formatError } from "../../../errors/format.ts"
import { createCollectionId } from "../../../foundation/ids.ts"
import { Box } from "../../../primitives/box/Box.tsx"
import { Stack } from "../../../primitives/stack/Stack.tsx"
import { Text } from "../../../primitives/text/Text.tsx"
import { useRuntimeFocus } from "../../../runtime/focus/hooks.ts"
import { useFocusState, useInkwindRuntime } from "../../../runtime/provider/hooks.ts"
import {
	handleVerticalNavigation,
	resolveCollectionSelectionId,
	syncCollection
} from "../../shared/collections.ts"
import { runSidebarChange } from "./errors.ts"
import type { SidebarProps } from "./types.ts"

function resolveSidebarColor(disabled: boolean | undefined, selected: boolean) {
	if (selected) {
		return "accent"
	}

	if (disabled) {
		return "textMuted"
	}

	return "text"
}

function reportSidebarError(error: Parameters<typeof formatError>[0]) {
	process.stderr.write(`${formatError(error)}\n`)
}

function SidebarItems({
	items,
	selectedId
}: {
	readonly items: SidebarProps["items"]
	readonly selectedId: string | undefined
}) {
	return items.map((item) => {
		const selected = item.id === selectedId
		return (
			<Stack key={item.id}>
				<Text
					style={{
						bold: selected,
						color: resolveSidebarColor(item.disabled, selected)
					}}>
					{selected ? "› " : "  "}
					{item.label}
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

function useSidebarBindings({
	active,
	collectionId,
	onChange,
	runtime,
	selectedId
}: {
	readonly active: boolean
	readonly collectionId: string
	readonly onChange: SidebarProps["onChange"]
	readonly runtime: ReturnType<typeof useInkwindRuntime>
	readonly selectedId: string | undefined
}) {
	useInput(
		(input, key) => {
			handleVerticalNavigation(active, collectionId, key, runtime)
			if (!(active && selectedId && (key.return || input === " "))) {
				return
			}

			runSidebarChange(onChange, selectedId).match(
				() => undefined,
				(error) => {
					reportSidebarError(error)
				}
			)
		},
		{
			isActive: active
		}
	)
}

function SidebarFrame({
	children,
	style
}: Pick<SidebarProps, "style"> & {
	readonly children: ReactNode
}) {
	return (
		<Box
			style={{
				...style,
				border: {
					color: "border",
					style: "single"
				},
				paddingX: "1",
				paddingY: "1",
				width: 28
			}}>
			<Stack
				style={{
					gap: "1"
				}}>
				{children}
			</Stack>
		</Box>
	)
}

export function Sidebar({
	active = true,
	defaultValue,
	items,
	onChange,
	style,
	title,
	value
}: SidebarProps) {
	const runtime = useInkwindRuntime()
	const collectionId = useRef(createCollectionId("sidebar", useId())).current
	const focusState = useFocusState(collectionId)
	const focus = useRuntimeFocus({
		active,
		autoFocus: active,
		collectionId,
		id: collectionId
	})
	const selectedId = resolveCollectionSelectionId(
		items,
		value ?? focusState.selectedId ?? defaultValue
	)
	const focusedId = resolveCollectionSelectionId(items, focusState.selectedId ?? selectedId)

	useEffect(() => {
		syncCollection(
			runtime,
			collectionId,
			items.map((item) => ({
				disabled: item.disabled,
				id: item.id,
				label: item.label
			})),
			selectedId
		)
	}, [
		collectionId,
		items,
		runtime,
		selectedId
	])

	useSidebarBindings({
		active: active && focus.isFocused,
		collectionId,
		onChange,
		runtime,
		selectedId: focusedId
	})

	return (
		<SidebarFrame style={style}>
			{title ? (
				<Text
					style={{
						bold: true
					}}>
					{title}
				</Text>
			) : null}
			<SidebarItems
				items={items}
				selectedId={selectedId}
			/>
		</SidebarFrame>
	)
}
