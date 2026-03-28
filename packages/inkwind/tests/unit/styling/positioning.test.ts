import { describe, expect, test } from "bun:test"
import { normalizeStyle } from "../../../src/styling/normalize/index.ts"
import { defaultTheme } from "../../../src/tokens/registry.ts"
import {
	createInsetCanonicalizationCases,
	createPositionFieldCases
} from "../../setup/fixtures/styling/positioning.ts"

describe("styling/positioning", () => {
	test.each(createPositionFieldCases())("$name", ({ expectedCode, style }) => {
		const result = normalizeStyle(defaultTheme, "box", style as never)

		expect(result.isErr()).toBe(true)
		expect(
			result.match(
				() => "",
				(error) => error.code
			)
		).toBe(expectedCode)
	})

	test.each(createInsetCanonicalizationCases())("$name", ({ expected, style }) => {
		const result = normalizeStyle(defaultTheme, "box", style)

		expect(
			result.match(
				(value) => value,
				() => undefined
			)
		).toMatchObject(expected)
	})
})
