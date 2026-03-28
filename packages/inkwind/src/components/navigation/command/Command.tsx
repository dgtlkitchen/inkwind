import { useEffect, useId, useRef, useState } from "react"
import { formatError } from "../../../errors/format.ts"
import { createCollectionId } from "../../../foundation/ids.ts"
import { Box } from "../../../primitives/box/Box.tsx"
import { Stack } from "../../../primitives/stack/Stack.tsx"
import { Text } from "../../../primitives/text/Text.tsx"
import { useRuntimeFocus } from "../../../runtime/focus/hooks.ts"
import { useCollectionNavigation } from "../../../runtime/keyboard/hooks.ts"
import { useFocusState, useInkwindRuntime } from "../../../runtime/provider/hooks.ts"
import { Input } from "../../forms/input/Input.tsx"
import { runCommandQueryChange, runCommandSelect } from "./errors.ts"
import type { CommandItem, CommandProps } from "./types.ts"

function matchesCommand(query: string, item: CommandItem) {
	const source = [
		item.label,
		...(item.keywords ?? [])
	]
		.join(" ")
		.toLowerCase()
	return source.includes(query.toLowerCase())
}

function syncCommandCollection(
	collectionId: string,
	items: readonly CommandItem[],
	runtime: ReturnType<typeof useInkwindRuntime>
) {
	runtime.registerCollection(
		collectionId,
		items.map((item) => ({
			id: item.id,
			label: item.label
		}))
	)
}

function reportCommandError(error: Parameters<typeof formatError>[0]) {
	process.stderr.write(`${formatError(error)}\n`)
}

function updateQuery(
	nextValue: string,
	query: string | undefined,
	setInternalQuery: (nextValue: string) => void,
	onQueryChange: CommandProps["onQueryChange"]
) {
	if (query === undefined) {
		setInternalQuery(nextValue)
	}

	runCommandQueryChange(onQueryChange, nextValue).match(
		() => undefined,
		(error) => {
			reportCommandError(error)
		}
	)
}

function useCommandQuery(defaultQuery: string | undefined, query: string | undefined) {
	const [internalQuery, setInternalQuery] = useState(defaultQuery ?? "")

	useEffect(() => {
		if (query !== undefined) {
			setInternalQuery(query)
		}
	}, [
		query
	])

	return {
		currentQuery: query ?? internalQuery,
		setInternalQuery
	}
}

function syncCommandSelection(
	collectionId: string,
	items: readonly CommandItem[],
	runtime: ReturnType<typeof useInkwindRuntime>,
	selectedId: string | undefined
) {
	runtime.setSelection(collectionId, resolveCommandSelectionId(items, selectedId))
}

function submitCommand(activeItem: CommandItem | undefined, onSelect: CommandProps["onSelect"]) {
	runCommandSelect(onSelect, activeItem).match(
		() => undefined,
		(error) => {
			reportCommandError(error)
		}
	)
}

function CommandResults({
	items,
	selectedId
}: {
	readonly items: readonly CommandItem[]
	readonly selectedId: string | undefined
}) {
	return (
		<Stack
			style={{
				gap: "1"
			}}>
			{items.map((item) => {
				const selected = item.id === selectedId
				return (
					<Box
						key={item.id}
						style={{
							background: selected ? "accent" : "canvas",
							border: {
								color: selected ? "focus" : "border",
								style: "single"
							},
							paddingX: "1"
						}}>
						<Stack>
							<Text
								style={{
									color: selected ? "accentContrast" : "text"
								}}>
								{item.label}
							</Text>
							{item.detail ? (
								<Text
									style={{
										color: selected ? "accentContrast" : "textMuted"
									}}>
									{item.detail}
								</Text>
							) : null}
						</Stack>
					</Box>
				)
			})}
		</Stack>
	)
}

/**
 * Filterable command palette list with shared runtime navigation.
 */
export function Command({
	active = true,
	defaultQuery,
	items,
	onQueryChange,
	onSelect,
	placeholder = "Search commands",
	query,
	style
}: CommandProps) {
	const runtime = useInkwindRuntime()
	const collectionSeed = useId()
	const collectionId = useRef(createCollectionId("command", collectionSeed)).current
	const { currentQuery, setInternalQuery } = useCommandQuery(defaultQuery, query)
	const filteredItems = items.filter((item) => matchesCommand(currentQuery, item))
	const focusState = useFocusState(collectionId)
	const focus = useRuntimeFocus({
		active,
		autoFocus: active,
		collectionId,
		id: collectionId
	})
	const selectedId = resolveCommandSelectionId(filteredItems, focusState.selectedId)
	const activeItem = filteredItems.find((item) => item.id === selectedId)

	useEffect(() => {
		syncCommandCollection(collectionId, filteredItems, runtime)
		syncCommandSelection(collectionId, filteredItems, runtime, selectedId)
	}, [
		collectionId,
		filteredItems,
		runtime,
		selectedId
	])

	useCollectionNavigation({
		active: active && focus.isFocused,
		collectionId,
		orientation: "vertical"
	})

	return (
		<Stack
			style={{
				...style,
				gap: "1"
			}}>
			<Input
				active={active && focus.isFocused}
				onChange={(nextValue) => updateQuery(nextValue, query, setInternalQuery, onQueryChange)}
				onSubmit={() => submitCommand(activeItem, onSelect)}
				placeholder={placeholder}
				value={currentQuery}
			/>
			<CommandResults
				items={filteredItems}
				selectedId={selectedId}
			/>
		</Stack>
	)
}

export function resolveCommandSelectionId(
	items: readonly CommandItem[],
	selectedId: string | undefined
) {
	if (items.some((item) => item.id === selectedId)) {
		return selectedId
	}

	return items[0]?.id
}

export { submitCommand, updateQuery }
