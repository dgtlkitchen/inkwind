import { describe, expect, test } from "bun:test"
import { defaultTheme } from "../../../src/tokens/registry.ts"
import {
	resolveBorderStyleToken,
	resolveButtonTone,
	resolveComponentRole,
	resolveMotionRole,
	resolveMotionToken,
	resolveRadiusToken,
	resolveSpacingAlias,
	resolveSpacingToken,
	resolveSurfaceElevation,
	resolveTextRole
} from "../../../src/tokens/theme.ts"
import {
	createBorderScaleCases,
	createComponentScaleCases,
	createMotionScaleCases,
	createSpacingScaleCases,
	createTypographyScaleCases
} from "../../setup/fixtures/tokens/scales.ts"

describe("tokens/scales", () => {
	test.each(createSpacingScaleCases())("$name", ({ alias, expected, token }) => {
		if (token) {
			expect(
				resolveSpacingToken(defaultTheme, token).match(
					(value) => value,
					() => -1
				)
			).toBe(expected)
			return
		}

		expect(
			resolveSpacingAlias(defaultTheme, alias).match(
				(value) => value,
				() => ""
			)
		).toBe(expected)
	})

	test.each(createBorderScaleCases())("$name", ({
		border,
		expectedBorder,
		expectedRadius,
		radius
	}) => {
		expect(
			resolveBorderStyleToken(defaultTheme, border).match(
				(value) => value,
				() => null
			)
		).toBe(expectedBorder)
		expect(
			resolveRadiusToken(defaultTheme, radius).match(
				(value) => value,
				() => undefined
			)
		).toMatchObject(expectedRadius)
	})

	test.each(createMotionScaleCases())("$name", ({ expectedMotion, expectedRole, motion, role }) => {
		if (motion) {
			expect(
				resolveMotionToken(defaultTheme, motion).match(
					(value) => value,
					() => undefined
				)
			).toMatchObject(expectedMotion)
			return
		}

		expect(
			resolveMotionRole(defaultTheme, role).match(
				(value) => value,
				() => ""
			)
		).toBe(expectedRole)
	})

	test.each(createComponentScaleCases())("$name", ({
		elevation,
		expectedButton,
		expectedElevation,
		expectedRole,
		role,
		tone
	}) => {
		if (tone) {
			expect(
				resolveButtonTone(defaultTheme, tone).match(
					(value) => value,
					() => undefined
				)
			).toMatchObject(expectedButton)
			return
		}

		if (role) {
			expect(
				resolveComponentRole(defaultTheme, role).match(
					(value) => value,
					() => ""
				)
			).toBe(expectedRole)
			return
		}

		expect(
			resolveSurfaceElevation(defaultTheme, elevation).match(
				(value) => value,
				() => ""
			)
		).toBe(expectedElevation)
	})

	test.each(createTypographyScaleCases())("$name", ({ expected, role }) => {
		expect(
			resolveTextRole(defaultTheme, role).match(
				(value) => value,
				() => undefined
			)
		).toMatchObject(expected)
	})
})
