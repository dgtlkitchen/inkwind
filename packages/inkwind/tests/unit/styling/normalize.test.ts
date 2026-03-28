import { describe, expect, test } from "bun:test"
import { normalizeStyle } from "../../../src/styling/normalize/index.ts"
import { defaultTheme } from "../../../src/tokens/registry.ts"
import {
	createStyleCanonicalizationCases,
	createStyleNormalizationCases
} from "../../setup/fixtures/styling/normalize.ts"

describe("styling/normalize", () => {
	test.each(createStyleNormalizationCases())("$name", ({ expected, style }) => {
		expect(
			normalizeStyle(defaultTheme, "box", style).match(
				(value) => value,
				() => undefined
			)
		).toMatchObject(expected)
	})

	test.each(createStyleCanonicalizationCases())("$name", ({ expected, style }) => {
		expect(
			normalizeStyle(defaultTheme, "box", style).match(
				(value) => value,
				() => undefined
			)
		).toMatchObject(expected)
	})
})
