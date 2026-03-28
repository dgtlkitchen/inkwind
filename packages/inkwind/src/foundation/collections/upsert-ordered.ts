/**
 * Inserts or replaces an item while keeping the original order stable.
 */
export function upsertOrdered<
	Item extends {
		id: string
	}
>(items: readonly Item[], nextItem: Item): readonly Item[] {
	let existingIndex = -1
	for (let index = 0; index < items.length; index += 1) {
		if (items[index]?.id === nextItem.id) {
			existingIndex = index
			break
		}
	}

	if (existingIndex === -1) {
		const nextItems = items.slice()
		nextItems.push(nextItem)
		return nextItems
	}

	if (items[existingIndex] === nextItem) {
		return items
	}

	const nextItems = items.slice()
	nextItems[existingIndex] = nextItem
	return nextItems
}
