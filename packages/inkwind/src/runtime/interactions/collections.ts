import { selectEnabledId } from "../../foundation/collections.ts"
import type {
	CollectionEntry,
	CollectionState,
	InteractionState,
	SelectionState
} from "../types.ts"

function sameCollectionItems(
	currentItems: readonly CollectionEntry[],
	nextItems: readonly CollectionEntry[]
) {
	if (currentItems.length !== nextItems.length) {
		return false
	}

	return currentItems.every((item, index) => {
		const nextItem = nextItems[index]
		return (
			item?.disabled === nextItem?.disabled &&
			item?.id === nextItem?.id &&
			item?.label === nextItem?.label
		)
	})
}

function createSelection(selectedId: string | undefined): SelectionState {
	return {
		hoveredId: selectedId,
		selectedId
	}
}

function hasDuplicateCollectionIds(items: readonly CollectionEntry[]) {
	const seen = new Set<string>()

	for (const item of items) {
		if (seen.has(item.id)) {
			return item.id
		}

		seen.add(item.id)
	}

	return
}

function resolveCollectionSelection(
	items: readonly CollectionEntry[],
	selectedId: string | undefined
) {
	if (items.some((item) => item.id === selectedId && !item.disabled)) {
		return createSelection(selectedId)
	}

	return createSelection(selectEnabledId(items, selectedId, 1))
}

function updateCollectionState(
	state: InteractionState,
	collectionId: string,
	collection: CollectionState
): InteractionState {
	return {
		...state,
		collections: {
			...state.collections,
			[collectionId]: collection
		}
	}
}

/**
 * Registers or replaces one ordered runtime collection.
 */
function registerCollectionState(
	state: InteractionState,
	collectionId: string,
	items: readonly CollectionEntry[]
): InteractionState {
	const currentCollection = state.collections[collectionId]
	const selection = resolveCollectionSelection(items, currentCollection?.selection.selectedId)

	if (
		currentCollection &&
		currentCollection.selection.hoveredId === selection.hoveredId &&
		currentCollection.selection.selectedId === selection.selectedId &&
		sameCollectionItems(currentCollection.items, items)
	) {
		return state
	}

	return updateCollectionState(state, collectionId, {
		items,
		selection
	})
}

/**
 * Moves the active selection through one ordered collection.
 */
function moveSelectionState(
	state: InteractionState,
	collectionId: string,
	delta: 1 | -1
): InteractionState {
	const collection = state.collections[collectionId]
	if (!collection) {
		return state
	}

	const nextId = selectEnabledId(collection.items, collection.selection.selectedId, delta)
	if (nextId === collection.selection.selectedId) {
		return state
	}

	return updateCollectionState(state, collectionId, {
		...collection,
		selection: createSelection(nextId)
	})
}

function setSelectionState(
	state: InteractionState,
	collectionId: string,
	selectedId?: string
): InteractionState {
	const collection = state.collections[collectionId]
	if (!collection) {
		return state
	}

	const selection = resolveCollectionSelection(collection.items, selectedId)
	if (
		collection.selection.hoveredId === selection.hoveredId &&
		collection.selection.selectedId === selection.selectedId
	) {
		return state
	}

	return updateCollectionState(state, collectionId, {
		...collection,
		selection
	})
}

export {
	hasDuplicateCollectionIds,
	moveSelectionState,
	registerCollectionState,
	resolveCollectionSelection,
	setSelectionState
}
