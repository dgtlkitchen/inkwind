import { useDeferredValue } from "react"
import { createNormalizedStyleKey } from "../../foundation/ids.ts"
import { useInkwindRuntime, useRuntimeSelector } from "../../runtime/provider/hooks.ts"
import { createCompileCache } from "../../styling/compiler/cache.ts"
import { compileRecipe, compileStyle } from "../../styling/compiler/compile.ts"
import type { CompiledStyle, CompileRecipeInput } from "../../styling/compiler/types.ts"
import { normalizeStyle } from "../../styling/normalize/index.ts"
import type { BoxStyle, StyleTarget, TextStyle } from "../../styling/types/index.ts"
import type { InkwindTheme } from "../../tokens/types.ts"

const primitiveCache = createCompileCache()

function createFallbackCompiledStyle(
	target: StyleTarget,
	theme: InkwindTheme,
	message: string
): CompiledStyle {
	const fallbackResult =
		target === "box" ? normalizeStyle(theme, "box", {}) : normalizeStyle(theme, "text", {})
	const fallback = fallbackResult.isOk()
		? fallbackResult.value
		: {
				margin: {},
				padding: {},
				target
			}

	return {
		boxProps: target === "box" ? {} : undefined,
		diagnostics: [
			{
				code: "compiler_compile_error",
				field: "style",
				message,
				severity: "error"
			}
		],
		key: createNormalizedStyleKey([
			target,
			"fallback"
		]),
		normalized: fallback,
		textProps: {}
	}
}

export function compactBoxProps(
	props: CompiledStyle["boxProps"]
): Record<string, unknown> | undefined {
	if (!props) {
		return
	}

	return Object.fromEntries(Object.entries(props).filter(([, value]) => value !== undefined))
}

/**
 * Compiles primitive style input against the active runtime theme.
 */
export function useCompiledStyle(target: "box", style: BoxStyle | undefined): CompiledStyle<"box">
export function useCompiledStyle(
	target: "text",
	style: TextStyle | undefined
): CompiledStyle<"text">
export function useCompiledStyle(
	target: StyleTarget,
	style: BoxStyle | TextStyle | undefined
): CompiledStyle
export function useCompiledStyle(
	target: StyleTarget,
	style: BoxStyle | TextStyle | undefined
): CompiledStyle {
	const runtime = useInkwindRuntime()
	const theme = useRuntimeSelector(runtime.themeStore, (state): InkwindTheme => state)
	const deferredStyle = useDeferredValue(style)
	const compiled =
		target === "box"
			? compileStyle(
					{
						style: deferredStyle as BoxStyle | undefined,
						target: "box",
						theme
					},
					primitiveCache
				)
			: compileStyle(
					{
						style: deferredStyle as TextStyle | undefined,
						target: "text",
						theme
					},
					primitiveCache
				)

	if (compiled.isOk()) {
		return compiled.value
	}

	return createFallbackCompiledStyle(target, theme, compiled.error.message)
}

/**
 * Compiles one recipe selection against the active runtime theme.
 */
export function useCompiledRecipe<
	Target extends StyleTarget,
	Variants extends Record<string, readonly string[]>
>(input: Omit<CompileRecipeInput<Target, Variants>, "theme">): CompiledStyle<Target> {
	const runtime = useInkwindRuntime()
	const theme = useRuntimeSelector(runtime.themeStore, (state): InkwindTheme => state)
	const deferredRecipeStyle = useDeferredValue(input.recipeStyle)
	const deferredSelection = useDeferredValue(input.selection)
	const deferredSemanticStyle = useDeferredValue(input.semanticStyle)
	const deferredStyle = useDeferredValue(input.style)
	const compiled = compileRecipe(
		{
			...input,
			recipeStyle: deferredRecipeStyle,
			selection: deferredSelection,
			semanticStyle: deferredSemanticStyle,
			style: deferredStyle,
			theme
		} as unknown as CompileRecipeInput<Target, Variants>,
		primitiveCache
	)

	if (compiled.isOk()) {
		return compiled.value
	}

	return createFallbackCompiledStyle(
		input.target,
		theme,
		compiled.error.message
	) as CompiledStyle<Target>
}
