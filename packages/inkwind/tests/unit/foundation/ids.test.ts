import { describe, expect, test } from "bun:test"
import {
	createCollectionId,
	createComponentId,
	createNormalizedStyleKey
} from "../../../src/foundation/ids.ts"
import {
	createCollectionIdCases,
	createComponentIdCases,
	createNormalizedStyleKeyCases
} from "../../setup/fixtures/foundation/ids.ts"

describe("foundation/ids", () => {
	test.each(createNormalizedStyleKeyCases())("$name", ({ expected, left, right }) => {
		const leftKey = createNormalizedStyleKey(left)
		const rightKey = createNormalizedStyleKey(right)
		expect(leftKey === rightKey).toBe(expected)
	})

	test.each(createComponentIdCases())("$name", ({ expected, nameValue, scope }) => {
		expect(String(createComponentId(scope, nameValue))).toBe(expected)
	})

	test.each(createCollectionIdCases())("$name", ({ expected, nameValue, scope }) => {
		expect(String(createCollectionId(scope, nameValue))).toBe(expected)
	})
})
