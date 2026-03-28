import { describe, expect, test } from "bun:test"
import { describeError, formatError, serializeError } from "../../../src/errors/format.ts"
import {
	createFormatBoundaryCases,
	createFormatDetailCases,
	createFormatObjectCases
} from "../../setup/fixtures/errors/format.ts"

describe("errors/format", () => {
	test.each(createFormatBoundaryCases())("$name", ({ createValue, expected }) => {
		expect(formatError(createValue())).toBe(expected)
	})

	test.each(createFormatDetailCases())("$name", ({ error, expected }) => {
		expect(describeError(error)).toBe(expected)
		expect(formatError(error)).toBe(expected)
	})

	test.each(createFormatObjectCases())("$name", ({ error, expected, omittedKeys }) => {
		const serialized = serializeError(error)
		expect(serialized).toMatchObject(expected)
		for (const key of omittedKeys ?? []) {
			expect(serialized).not.toHaveProperty(key)
		}
	})
})
