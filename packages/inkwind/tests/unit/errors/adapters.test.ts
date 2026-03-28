import { describe, expect, test } from "bun:test"
import { fromUnknownError } from "../../../src/errors/adapters.ts"
import {
	createCompatibleAppErrorCases,
	createUnknownErrorCases,
	createWrappedForeignAppErrorCases
} from "../../setup/fixtures/errors/adapters.ts"

const COMPILER_INPUT = {
	code: "compiler_invalid_style",
	message: "Compiler failed",
	module: "compiler"
} as const

describe("errors/adapters", () => {
	test.each(createUnknownErrorCases())("$name", ({ expected, value }) => {
		expect(fromUnknownError(COMPILER_INPUT, value)).toMatchObject(expected)
	})

	test.each(createCompatibleAppErrorCases())("$name", ({ value }) => {
		expect(fromUnknownError(COMPILER_INPUT, value)).toBe(value)
	})

	test.each(createWrappedForeignAppErrorCases())("$name", ({
		createValue,
		expected,
		expectsOriginalCause
	}) => {
		const foreign = createValue()
		const error = fromUnknownError(COMPILER_INPUT, foreign)

		expect(error).toMatchObject(expected)
		if (expectsOriginalCause) {
			expect(error.cause).toBe(foreign)
		}
	})
})
