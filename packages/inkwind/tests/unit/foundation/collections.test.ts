import { describe, expect, test } from "bun:test"
import { indexById, selectEnabledId, upsertOrdered } from "../../../src/foundation/collections.ts"
import {
	createOrderedLookupCases,
	createStableCollectionCases,
	createStructuralSharingCases
} from "../../setup/fixtures/foundation/collections.ts"

describe("foundation/collections", () => {
	test.each(createStableCollectionCases())("$name", ({ currentId, delta, expected, items }) => {
		expect(selectEnabledId(items, currentId, delta)).toBe(expected)
	})

	test.each(createOrderedLookupCases())("$name", ({ expected, items, key }) => {
		expect(indexById(items).get(key)?.value).toBe(expected)
	})

	test.each(createStructuralSharingCases())("$name", ({
		expectedValue,
		items,
		nextItem,
		sameReference
	}) => {
		const currentItem = items[0] ?? nextItem
		const result = upsertOrdered(items, sameReference ? currentItem : nextItem)

		expect(result.find((item) => item.id === nextItem.id)?.value).toBe(expectedValue)
		expect(result === items).toBe(sameReference)
	})
})
