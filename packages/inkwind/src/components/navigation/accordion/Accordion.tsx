import { useInput } from "ink"
import { useEffect, useId, useRef, useState, useTransition } from "react"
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
import { renderOptionalContent } from "../../shared/content.tsx"
import { runAccordionExpandedChange } from "./errors.ts"
import type { AccordionProps } from "./types.ts"

function resolveNextExpandedIds(
	expandedIds: readonly string[],
	multiple: boolean,
	selectedId: string
) {
	if (expandedIds.includes(selectedId)) {
		return expandedIds.filter((id) => id !== selectedId)
	}

	if (multiple) {
		return [
			...expandedIds,
			selectedId
		]
	}

	return [
		selectedId
	]
}

function reportAccordionError(error: Parameters<typeof formatError>[0]) {
	process.stderr.write(`${formatError(error)}\n`)
}

function useAccordionBindings({
	active,
	collectionId,
	expandedIds,
	multiple,
	onExpandedChange,
	runtime,
	selectedId,
	setExpandedIds,
	startTransition
}: {
	readonly active: boolean
	readonly collectionId: string
	readonly expandedIds: readonly string[]
	readonly multiple: boolean
	readonly onExpandedChange: AccordionProps["onExpandedChange"]
	readonly runtime: ReturnType<typeof useInkwindRuntime>
	readonly selectedId: string | undefined
	readonly setExpandedIds: (expandedIds: readonly string[]) => void
	readonly startTransition: ReturnType<typeof useTransition>[1]
}) {
	useInput(
		(input, key) => {
			if (!active) {
				return
			}

			handleVerticalNavigation(true, collectionId, key, runtime)
			if (!(selectedId && (key.return || input === " "))) {
				return
			}

			const nextExpandedIds = resolveNextExpandedIds(expandedIds, multiple, selectedId)
			startTransition(() => {
				setExpandedIds(nextExpandedIds)
			})
			runAccordionExpandedChange(onExpandedChange, nextExpandedIds).match(
				() => undefined,
				(error) => {
					reportAccordionError(error)
				}
			)
		},
		{
			isActive: active
		}
	)
}

function AccordionItems({
	expandedIds,
	items,
	selectedId
}: {
	readonly expandedIds: readonly string[]
	readonly items: AccordionProps["items"]
	readonly selectedId: string | undefined
}) {
	return items.map((item) => {
		const expanded = expandedIds.includes(item.id)
		const selected = item.id === selectedId
		return (
			<Box
				key={item.id}
				style={{
					border: {
						color: selected ? "focus" : "border",
						style: "single"
					},
					paddingX: "1",
					paddingY: "1"
				}}>
				<Stack
					style={{
						gap: "1"
					}}>
					<Text
						style={{
							bold: true,
							color: item.disabled ? "textMuted" : "text"
						}}>
						{expanded ? "▾" : "▸"} {item.label}
					</Text>
					{expanded ? renderOptionalContent(item.content) : null}
				</Stack>
			</Box>
		)
	})
}

export function Accordion({
	active = true,
	defaultExpandedIds = [],
	items,
	multiple = true,
	onExpandedChange,
	style
}: AccordionProps) {
	const runtime = useInkwindRuntime()
	const collectionId = useRef(createCollectionId("accordion", useId())).current
	const focusState = useFocusState(collectionId)
	const focus = useRuntimeFocus({
		active,
		autoFocus: active,
		collectionId,
		id: collectionId
	})
	const [expandedIds, setExpandedIds] = useState(defaultExpandedIds)
	const [, startTransition] = useTransition()
	const selectedId = resolveCollectionSelectionId(items, focusState.selectedId)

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

	useAccordionBindings({
		active: active && focus.isFocused,
		collectionId,
		expandedIds,
		multiple,
		onExpandedChange,
		runtime,
		selectedId,
		setExpandedIds,
		startTransition
	})

	return (
		<Stack
			style={{
				...style,
				gap: "1"
			}}>
			<AccordionItems
				expandedIds={expandedIds}
				items={items}
				selectedId={selectedId}
			/>
		</Stack>
	)
}
