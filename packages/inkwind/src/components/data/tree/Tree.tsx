import { useInput } from "ink"
import { useEffect, useId, useRef, useState, useTransition } from "react"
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
import { runTreeExpandedChange, runTreeSelect } from "./errors.ts"
import type { TreeItem, TreeProps } from "./types.ts"

type VisibleTreeItem = TreeItem & {
	readonly depth: number
	readonly parentId?: string
}

type TreeAction =
	| {
			readonly itemId: string
			readonly kind: "collapse" | "expand" | "select"
	  }
	| {
			readonly kind: "focus-parent"
			readonly parentId: string
	  }
	| {
			readonly kind: "skip"
	  }

function flattenTree(
	items: readonly TreeItem[],
	expandedIds: ReadonlySet<string>,
	depth = 0,
	parentId?: string
): readonly VisibleTreeItem[] {
	return items.flatMap((item) => {
		const current = [
			{
				...item,
				depth,
				parentId
			}
		]

		if (!(item.children && expandedIds.has(item.id))) {
			return current
		}

		return [
			...current,
			...flattenTree(item.children, expandedIds, depth + 1, item.id)
		]
	})
}

function hasChildren(item: VisibleTreeItem | undefined) {
	return (item?.children?.length ?? 0) > 0
}

function resolveExpandedIds(expandedIds: readonly string[], itemId: string, expanded: boolean) {
	if (expanded) {
		return expandedIds.filter((id) => id !== itemId)
	}

	return Array.from(
		new Set([
			...expandedIds,
			itemId
		])
	)
}

function resolveTreeIndicator(item: VisibleTreeItem, expanded: boolean) {
	if (!hasChildren(item)) {
		return "  "
	}

	return expanded ? "▾ " : "▸ "
}

function reportTreeError(error: Parameters<typeof formatError>[0]) {
	process.stderr.write(`${formatError(error)}\n`)
}

function resolveTreeAction({
	activeItem,
	expandedIdSet,
	input,
	key
}: {
	readonly activeItem: VisibleTreeItem | undefined
	readonly expandedIdSet: ReadonlySet<string>
	readonly input: string
	readonly key: Parameters<Parameters<typeof useInput>[0]>[1]
}): TreeAction {
	if (key.rightArrow && activeItem && hasChildren(activeItem)) {
		return {
			itemId: activeItem.id,
			kind: "expand"
		}
	}

	if (key.leftArrow && activeItem) {
		if (expandedIdSet.has(activeItem.id)) {
			return {
				itemId: activeItem.id,
				kind: "collapse"
			}
		}

		if (activeItem.parentId) {
			return {
				kind: "focus-parent",
				parentId: activeItem.parentId
			}
		}
	}

	if ((key.return || input === " ") && activeItem) {
		return {
			itemId: activeItem.id,
			kind: "select"
		}
	}

	return {
		kind: "skip"
	}
}

function applyTreeExpandedIds({
	currentExpandedIds,
	itemId,
	onExpandedChange,
	setExpandedIds,
	shouldCollapse,
	startTransition
}: {
	readonly currentExpandedIds: readonly string[]
	readonly itemId: string
	readonly onExpandedChange: TreeProps["onExpandedChange"]
	readonly setExpandedIds: (expandedIds: readonly string[]) => void
	readonly shouldCollapse: boolean
	readonly startTransition: ReturnType<typeof useTransition>[1]
}) {
	const nextIds = resolveExpandedIds(currentExpandedIds, itemId, shouldCollapse)
	startTransition(() => {
		setExpandedIds(nextIds)
	})
	runTreeExpandedChange(onExpandedChange, nextIds, itemId).match(
		() => undefined,
		(error) => {
			reportTreeError(error)
		}
	)
}

function useTreeBindings({
	active,
	activeItem,
	collectionId,
	expandedIdSet,
	internalExpandedIds,
	onExpandedChange,
	onSelect,
	runtime,
	setExpandedIds,
	startTransition
}: {
	readonly active: boolean
	readonly activeItem: VisibleTreeItem | undefined
	readonly collectionId: string
	readonly expandedIdSet: ReadonlySet<string>
	readonly internalExpandedIds: readonly string[]
	readonly onExpandedChange: TreeProps["onExpandedChange"]
	readonly onSelect: TreeProps["onSelect"]
	readonly runtime: ReturnType<typeof useInkwindRuntime>
	readonly setExpandedIds: (expandedIds: readonly string[]) => void
	readonly startTransition: ReturnType<typeof useTransition>[1]
}) {
	useInput(
		(input, key) => {
			if (!active) {
				return
			}

			handleVerticalNavigation(true, collectionId, key, runtime)
			const action = resolveTreeAction({
				activeItem,
				expandedIdSet,
				input,
				key
			})
			if (action.kind === "skip") {
				return
			}

			if (action.kind === "focus-parent") {
				runtime.setSelection(collectionId, action.parentId)
				return
			}

			if (action.kind === "select") {
				runTreeSelect(onSelect, action.itemId).match(
					() => undefined,
					(error) => {
						reportTreeError(error)
					}
				)
				return
			}

			applyTreeExpandedIds({
				currentExpandedIds: internalExpandedIds,
				itemId: action.itemId,
				onExpandedChange,
				setExpandedIds,
				shouldCollapse: action.kind === "collapse",
				startTransition
			})
		},
		{
			isActive: active
		}
	)
}

function TreeItems({
	activeId,
	expandedIdSet,
	visibleItems
}: {
	readonly activeId: string | undefined
	readonly expandedIdSet: ReadonlySet<string>
	readonly visibleItems: readonly VisibleTreeItem[]
}) {
	return visibleItems.map((item) => {
		const expanded = expandedIdSet.has(item.id)
		const selected = item.id === activeId
		return (
			<Text
				key={item.id}
				style={{
					color: selected ? "accent" : "text",
					dim: item.disabled
				}}>
				{" ".repeat(item.depth * 2)}
				{resolveTreeIndicator(item, expanded)}
				{item.label}
			</Text>
		)
	})
}

function useTreeCollection({
	activeId,
	collectionId,
	runtime,
	visibleItems
}: {
	readonly activeId: string | undefined
	readonly collectionId: string
	readonly runtime: ReturnType<typeof useInkwindRuntime>
	readonly visibleItems: readonly VisibleTreeItem[]
}) {
	useEffect(() => {
		syncCollection(
			runtime,
			collectionId,
			visibleItems.map((item) => ({
				disabled: item.disabled,
				id: item.id,
				label: item.label
			})),
			activeId
		)
	}, [
		activeId,
		collectionId,
		runtime,
		visibleItems
	])
}

export function Tree({
	active = true,
	defaultExpandedIds = [],
	defaultSelectedId,
	items,
	onExpandedChange,
	onSelect,
	selectedId,
	style
}: TreeProps) {
	const runtime = useInkwindRuntime()
	const collectionId = useRef(createCollectionId("tree", useId())).current
	const focusState = useFocusState(collectionId)
	const [internalExpandedIds, setInternalExpandedIds] = useState(defaultExpandedIds)
	const [, startTransition] = useTransition()
	const expandedIdSet = new Set(internalExpandedIds)
	const visibleItems = flattenTree(items, expandedIdSet)
	const activeId = resolveCollectionSelectionId(
		visibleItems,
		selectedId ?? focusState.selectedId ?? defaultSelectedId
	)
	const activeItem = visibleItems.find((item) => item.id === activeId)

	useTreeCollection({
		activeId,
		collectionId,
		runtime,
		visibleItems
	})

	useTreeBindings({
		active,
		activeItem,
		collectionId,
		expandedIdSet,
		internalExpandedIds,
		onExpandedChange,
		onSelect,
		runtime,
		setExpandedIds: setInternalExpandedIds,
		startTransition
	})

	return (
		<Stack
			style={{
				...style,
				gap: "1"
			}}>
			<TreeItems
				activeId={activeId}
				expandedIdSet={expandedIdSet}
				visibleItems={visibleItems}
			/>
		</Stack>
	)
}
