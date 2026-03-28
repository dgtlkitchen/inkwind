/**
 * Returns the next enabled item id while respecting collection order.
 */
export function selectEnabledId<
	Id extends string,
	Item extends {
		disabled?: boolean
		id: Id
	}
>(items: readonly Item[], currentId: Id | undefined, delta: 1 | -1): Id | undefined {
	if (items.length === 0) {
		return
	}

	let startIndex = -1
	for (let index = 0; index < items.length; index += 1) {
		if (items[index]?.id === currentId) {
			startIndex = index
			break
		}
	}

	if (startIndex === -1) {
		startIndex = delta === 1 ? -1 : items.length
	}

	for (let step = 1; step <= items.length; step += 1) {
		const nextIndex = (startIndex + delta * step + items.length) % items.length
		const nextItem = items[nextIndex]
		if (nextItem && !nextItem.disabled) {
			return nextItem.id
		}
	}
}
