/**
 * Builds a stable lookup table by `id`.
 */
export function indexById<
	Id extends string,
	Item extends {
		id: Id
	}
>(items: readonly Item[]): ReadonlyMap<Id, Item> {
	const lookup = new Map<Id, Item>()
	for (const item of items) {
		lookup.set(item.id, item)
	}

	return lookup
}
