import { describe, expect, test } from "bun:test"
import { defaultTheme } from "../../../src/tokens/registry.ts"
import { createTheme, resolveColorToken, resolveRadiusToken } from "../../../src/tokens/theme.ts"
import {
	createMissingTokenCases,
	createThemeOverrideCases,
	createThemeRemapCases
} from "../../setup/fixtures/tokens/themes.ts"

describe("tokens/themes", () => {
	test.each(createThemeRemapCases())("$name", ({ expectedAccent, override }) => {
		const theme = createTheme(override)
		expect(theme.colors.accent).toBe(expectedAccent)
		expect(theme.colors.text).toBe(defaultTheme.colors.text)
		expect(theme).not.toBe(defaultTheme)
	})

	test.each(createThemeOverrideCases())("$name", ({
		expectedGap,
		expectedRadius,
		override,
		placement,
		radius
	}) => {
		const theme = createTheme(override)
		expect(theme.placement[placement]).toBe(expectedGap)
		expect(theme.radii[radius]).toMatchObject(expectedRadius)
	})

	test.each(createMissingTokenCases())("$name", ({ expectedCode, radius, role }) => {
		const result = role
			? resolveColorToken(defaultTheme, role)
			: resolveRadiusToken(defaultTheme, radius)
		expect(result.isErr()).toBe(true)
		expect(
			result.match(
				() => "",
				(error) => error.code
			)
		).toBe(expectedCode)
	})
})
