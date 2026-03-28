import { describe, expect, test } from "bun:test"
import { assertNever, defined, invariant, isRecord } from "../../../src/foundation/invariants.ts"
import {
	createAssertNeverCases,
	createDefinedCases,
	createInvariantCases,
	createRecordCases
} from "../../setup/fixtures/foundation/invariants.ts"

describe("foundation/invariants", () => {
	test.each(createInvariantCases())("$name", ({ condition, message, throws }) => {
		const run = () => invariant(condition, message)
		if (throws) {
			expect(run).toThrow(message)
			return
		}

		expect(run).not.toThrow()
	})

	test.each(createAssertNeverCases())("$name", ({ message, value }) => {
		expect(() => assertNever(value as never, message)).toThrow(message)
	})

	test.each(createDefinedCases())("$name", ({ expected, message, throws, value }) => {
		const run = () => defined(value, message)
		if (throws) {
			expect(run).toThrow(message)
			return
		}

		if (expected === undefined) {
			throw new Error("Expected a defined value for non-throwing cases.")
		}

		expect(run()).toBe(expected)
	})

	test.each(createRecordCases())("$name", ({ expected, value }) => {
		expect(isRecord(value)).toBe(expected)
	})
})
