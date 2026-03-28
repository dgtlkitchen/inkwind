import { describe, expect, test } from "bun:test"
import { err, Result } from "neverthrow"
import { fromAsyncThrowable, fromPromise, fromThrowable } from "../../../src/errors/adapters.ts"
import { createAppError } from "../../../src/errors/create.ts"
import {
	createCombineAllErrorCases,
	createPromiseWrapperCases,
	createThrowableWrapperCases
} from "../../setup/fixtures/errors/result.ts"

describe("errors/result", () => {
	test.each(createThrowableWrapperCases())("$name", ({ expected }) => {
		const wrapped = fromThrowable(
			() => {
				throw new Error(expected)
			},
			{
				code: "compiler_invalid_style",
				message: "Compiler failed",
				module: "compiler"
			}
		)

		expect(
			wrapped().match(
				() => "",
				(error) => error.message
			)
		).toBe(expected)
	})

	test.each(createPromiseWrapperCases())("$name", async ({ expected, name }) => {
		if (name.includes("fromPromise")) {
			const result = await fromPromise(Promise.reject(new Error(expected)), {
				code: "runtime_missing_overlay",
				message: "Overlay failed",
				module: "runtime"
			})

			expect(
				result.match(
					() => "",
					(error) => error.message
				)
			).toBe(expected)
			return
		}

		const wrapped = fromAsyncThrowable(() => Promise.reject(new Error(expected)), {
			code: "runtime_missing_overlay",
			message: "Overlay failed",
			module: "runtime"
		})
		const result = await wrapped()

		expect(
			result.match(
				() => "",
				(error) => error.message
			)
		).toBe(expected)
	})

	test.each(createCombineAllErrorCases())("$name", ({ expectedCodes }) => {
		const result = Result.combineWithAllErrors([
			err(
				createAppError({
					code: expectedCodes[0],
					message: "Compiler failed",
					module: "compiler"
				})
			),
			err(
				createAppError({
					code: expectedCodes[1],
					message: "Overlay failed",
					module: "runtime"
				})
			)
		])

		expect(result.isErr()).toBe(true)
		expect(result._unsafeUnwrapErr().map((error) => error.code)).toEqual([
			...expectedCodes
		])
	})
})
