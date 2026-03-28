import { describe, expect, test } from "bun:test"
import { createAppError } from "../../../src/errors/create.ts"
import {
	createAppErrorCases,
	createCauseCarryCases,
	createRetryableDefaultCases
} from "../../setup/fixtures/errors/create.ts"

describe("errors/create", () => {
	test.each(createAppErrorCases())("$name", ({ input }) => {
		const error = createAppError(input)
		expect(error.code).toBe(input.code)
		expect(error.module).toBe(input.module)
	})

	test.each(createRetryableDefaultCases())("$name", ({ expected, input }) => {
		expect(createAppError(input).retryable).toBe(expected)
	})

	test.each(createCauseCarryCases())("$name", ({ cause, input }) => {
		expect(
			createAppError({
				...input,
				cause
			}).cause
		).toBe(cause)
	})
})
