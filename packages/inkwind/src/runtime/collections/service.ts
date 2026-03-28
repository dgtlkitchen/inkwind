import { err, ok } from "neverthrow"
import { createRuntimeError } from "../errors.ts"
import {
	hasDuplicateCollectionIds,
	moveSelectionState,
	registerCollectionState,
	setSelectionState
} from "../interactions/collections.ts"
import type { CollectionService, InteractionState, RuntimeStore, SelectionState } from "../types.ts"

function getSelection(
	interactionStore: RuntimeStore<InteractionState>,
	collectionId: string
): SelectionState | undefined {
	return interactionStore.getSnapshot().collections[collectionId]?.selection
}

export function createCollectionService(
	interactionStore: RuntimeStore<InteractionState>
): CollectionService {
	return {
		moveSelection: (collectionId, delta) => {
			if (!interactionStore.getSnapshot().collections[collectionId]) {
				return err(
					createRuntimeError(
						"runtime_collection_missing",
						`Collection "${collectionId}" is not registered.`,
						{
							collectionId
						}
					)
				)
			}

			interactionStore.update((state) => moveSelectionState(state, collectionId, delta))
			return ok(getSelection(interactionStore, collectionId) ?? {})
		},
		registerCollection: (collectionId, items) => {
			const duplicateId = hasDuplicateCollectionIds(items)
			if (duplicateId) {
				return err(
					createRuntimeError(
						"runtime_collection_conflict",
						`Collection "${collectionId}" contains a duplicate item id.`,
						{
							collectionId,
							itemId: duplicateId
						}
					)
				)
			}

			interactionStore.update((state) => registerCollectionState(state, collectionId, items))
			return ok(getSelection(interactionStore, collectionId) ?? {})
		},
		setSelection: (collectionId, selectedId) => {
			if (!interactionStore.getSnapshot().collections[collectionId]) {
				return err(
					createRuntimeError(
						"runtime_collection_missing",
						`Collection "${collectionId}" is not registered.`,
						{
							collectionId,
							selectedId
						}
					)
				)
			}

			interactionStore.update((state) => setSelectionState(state, collectionId, selectedId))
			return ok(getSelection(interactionStore, collectionId) ?? {})
		}
	}
}
