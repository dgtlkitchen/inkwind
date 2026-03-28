import { describe, expect, test } from "bun:test"
import {
	createStylingError,
	errInvalidStyleField,
	errUnsupportedRecipeState
} from "../../../src/styling/errors.ts"
import { createStylingErrorCases } from "../../setup/fixtures/styling/errors.ts"

describe("styling/errors", () => {
	test.each(createStylingErrorCases())("$name", ({ code, context, message }) => {
		const error =
			code === "styling_invalid_field_value"
				? errInvalidStyleField("spacing", Number.POSITIVE_INFINITY, message).error
				: errUnsupportedRecipeState("tone", "ghost").error

		expect(error).toMatchObject({
			code,
			context,
			message,
			module: "styling"
		})

		expect(createStylingError(code, message, context)).toMatchObject({
			code,
			context,
			message,
			module: "styling"
		})
	})
})
