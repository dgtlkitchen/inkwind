import { describe, expect, test } from "bun:test"
import { normalizeStyle } from "../../../src/styling/normalize/index.ts"
import { defaultTheme } from "../../../src/tokens/registry.ts"
import {
	createMissingStyleTokenCases,
	createTokenResolutionCases
} from "../../setup/fixtures/styling/resolution.ts"

describe("styling/resolution", () => {
	test.each(createTokenResolutionCases())("$name", ({ expectedPadding, style }) => {
		expect(
			normalizeStyle(defaultTheme, "box", style).match(
				(value) => value.padding.left,
				() => undefined
			)
		).toBe(expectedPadding)
	})

	test.each(createMissingStyleTokenCases())("$name", ({ errorCode, style }) => {
		const result = normalizeStyle(defaultTheme, "box", style)
		expect(result.isErr()).toBe(true)
		expect(
			result.match(
				() => "",
				(error) => error.code
			)
		).toBe(errorCode)
	})
})
