import { describe, expect, test } from "bun:test"
import { defaultTheme } from "../../../src/tokens/registry.ts"
import { resolveColorToken, resolveIntentTone } from "../../../src/tokens/theme.ts"
import {
	createColorRoleCases,
	createContrastRoleCases,
	createToneAliasCases
} from "../../setup/fixtures/tokens/roles.ts"

describe("tokens/roles", () => {
	test.each(createColorRoleCases())("$name", ({ expected, role }) => {
		expect(
			resolveColorToken(defaultTheme, role).match(
				(value) => value,
				() => ""
			)
		).toBe(expected)
	})

	test.each(createToneAliasCases())("$name", ({ expected, intent }) => {
		expect(
			resolveIntentTone(defaultTheme, intent).match(
				(value) => value,
				() => undefined
			)
		).toMatchObject(expected)
	})

	test.each(createContrastRoleCases())("$name", ({ expected, role }) => {
		expect(
			resolveColorToken(defaultTheme, role).match(
				(value) => value,
				() => ""
			)
		).toBe(expected)
	})
})
