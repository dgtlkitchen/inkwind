import type { Key } from "ink"
import type { CollectionEntry, Runtime } from "../../runtime/types.ts"

export type SharedCollectionItem = {
	readonly disabled?: boolean
	readonly id: string
	readonly label?: string
}

export function resolveCollectionSelectionId<Item extends SharedCollectionItem>(
	items: readonly Item[],
	selectedId: string | undefined
) {
	if (items.some((item) => item.id === selectedId && !item.disabled)) {
		return selectedId
	}

	return items.find((item) => !item.disabled)?.id ?? items[0]?.id
}

export function toCollectionEntries<Item extends SharedCollectionItem>(
	items: readonly Item[]
): readonly CollectionEntry[] {
	return items.map((item) => ({
		disabled: item.disabled,
		id: item.id,
		label: item.label
	}))
}

export function syncCollection<Item extends SharedCollectionItem>(
	runtime: Pick<Runtime, "registerCollection" | "setSelection">,
	collectionId: string,
	items: readonly Item[],
	selectedId: string | undefined
) {
	runtime.registerCollection(collectionId, toCollectionEntries(items))

	if (selectedId) {
		runtime.setSelection(collectionId, selectedId)
	}
}

export function handleHorizontalNavigation(
	active: boolean,
	collectionId: string,
	key: Key,
	runtime: Pick<Runtime, "moveSelection">
) {
	if (!active) {
		return
	}

	if (key.leftArrow) {
		runtime.moveSelection(collectionId, -1)
	} else if (key.rightArrow) {
		runtime.moveSelection(collectionId, 1)
	}
}

export function handleVerticalNavigation(
	active: boolean,
	collectionId: string,
	key: Key,
	runtime: Pick<Runtime, "moveSelection">
) {
	if (!active) {
		return
	}

	if (key.upArrow) {
		runtime.moveSelection(collectionId, -1)
	} else if (key.downArrow) {
		runtime.moveSelection(collectionId, 1)
	}
}
