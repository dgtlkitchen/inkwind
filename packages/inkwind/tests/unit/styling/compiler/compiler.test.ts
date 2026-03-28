import { describe, expect, test } from "bun:test"
import { createCompileCache } from "../../../../src/styling/compiler/cache.ts"
import { compileRecipe, compileStyle } from "../../../../src/styling/compiler/compile.ts"
import { defaultTheme } from "../../../../src/tokens/registry.ts"
import { createTheme } from "../../../../src/tokens/theme.ts"
import {
	createCompileCases,
	createCompileRecipeCases,
	createCompilerDiagnosticCases,
	createTextCompileCases,
	createTextCompileRecipeCases
} from "../../../setup/fixtures/styling/compiler/cases.ts"

describe("compiler", () => {
	test.each(createCompileCases())("$name", ({ expectedBoxProps, expectedErrorCode, style }) => {
		const cache = createCompileCache()
		const result = compileStyle(
			{
				style,
				target: "box",
				theme: defaultTheme
			},
			cache
		)

		if (expectedErrorCode) {
			expect(result._unsafeUnwrapErr().code).toBe(expectedErrorCode)
			return
		}

		expect(result.isOk()).toBe(true)
		expect(result._unsafeUnwrap().boxProps).toMatchObject(expectedBoxProps ?? {})
	})

	test("cache keeps diagnostics scoped to the current compile call", () => {
		const cache = createCompileCache()
		const first = compileStyle(
			{
				style: {
					paddingX: "2"
				},
				target: "box",
				theme: defaultTheme
			},
			cache
		)
		const second = compileStyle(
			{
				style: {
					paddingX: "2"
				},
				target: "box",
				theme: defaultTheme
			},
			cache
		)

		expect(first._unsafeUnwrap().diagnostics).toHaveLength(0)
		expect(second._unsafeUnwrap().diagnostics).toHaveLength(0)
	})

	test("absolute right and bottom offsets are emitted into Ink box props", () => {
		const result = compileStyle({
			style: {
				bottom: 2,
				position: "absolute",
				right: 3
			},
			target: "box",
			theme: defaultTheme
		})

		expect(result._unsafeUnwrap().boxProps).toMatchObject({
			marginBottom: 2,
			marginRight: 3,
			position: "absolute"
		})
	})

	test("cache keeps theme-resolved props scoped to the active theme", () => {
		const cache = createCompileCache()
		const redTheme = createTheme({
			colors: {
				accent: "red"
			}
		})
		const blueTheme = createTheme({
			colors: {
				accent: "blue"
			}
		})
		const red = compileStyle(
			{
				style: {
					background: "accent"
				},
				target: "box",
				theme: redTheme
			},
			cache
		)._unsafeUnwrap()
		const blue = compileStyle(
			{
				style: {
					background: "accent"
				},
				target: "box",
				theme: blueTheme
			},
			cache
		)._unsafeUnwrap()

		expect(red.key).not.toBe(blue.key)
		expect(red.boxProps?.backgroundColor).toBe("red")
		expect(blue.boxProps?.backgroundColor).toBe("blue")
	})

	test.each(createCompilerDiagnosticCases())("$name", ({ expectedDiagnostics, input }) => {
		const result = compileStyle({
			...input,
			theme: defaultTheme
		})

		expect(result._unsafeUnwrap().diagnostics).toMatchObject(expectedDiagnostics)
	})

	test.each(createTextCompileCases())("$name", ({ expectedTextProps, style }) => {
		const result = compileStyle({
			style,
			target: "text",
			theme: defaultTheme
		})

		expect(result._unsafeUnwrap().textProps).toMatchObject(expectedTextProps)
	})

	test.each(createCompileRecipeCases())("$name", ({
		expectedBoxProps,
		expectedErrorCode,
		input
	}) => {
		const result = compileRecipe({
			...input,
			theme: defaultTheme
		})

		if (expectedErrorCode) {
			expect(result._unsafeUnwrapErr().code).toBe(expectedErrorCode)
			return
		}

		expect(result._unsafeUnwrap().boxProps).toMatchObject(expectedBoxProps ?? {})
	})

	test.each(createTextCompileRecipeCases())("$name", ({ expectedTextProps, input }) => {
		const result = compileRecipe({
			...input,
			theme: defaultTheme
		})

		expect(result._unsafeUnwrap().textProps).toMatchObject(expectedTextProps)
	})
})
