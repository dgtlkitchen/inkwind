import { err, ok } from "neverthrow"
import { createNormalizedStyleKey } from "../../foundation/ids.ts"
import { getThemeBorderStyleValue, getThemeColorValue } from "../../tokens/theme.ts"
import { normalizeStyle } from "../normalize/index.ts"
import { resolveRecipe } from "../recipes/index.ts"
import type { BoxStyle, StyleTarget, TextStyle } from "../types/index.ts"
import { createCompilerError } from "./errors.ts"
import { mergeCompileLayers } from "./merge.ts"
import type {
	CompileCache,
	CompileDiagnostic,
	CompiledStyle,
	CompileInput,
	CompileRecipeInput,
	CompileResult,
	InkBoxProps,
	InkTextProps
} from "./types.ts"

const ALIGN_MAP = {
	center: "center",
	end: "flex-end",
	start: "flex-start",
	stretch: "stretch"
} as const

const JUSTIFY_MAP = {
	around: "space-around",
	between: "space-between",
	center: "center",
	end: "flex-end",
	evenly: "space-evenly",
	start: "flex-start"
} as const

function resolveAbsoluteMargin(
	margin: number | undefined,
	offset: number | undefined,
	position: CompiledStyle["normalized"]["position"]
) {
	return position === "absolute" ? (offset ?? 0) + (margin ?? 0) : margin
}

function toBoxProps<Target extends StyleTarget>(
	theme: CompileInput<Target>["theme"],
	style: CompiledStyle<Target>["normalized"]
): InkBoxProps {
	return {
		alignItems: style.align ? ALIGN_MAP[style.align] : undefined,
		backgroundColor: style.background ? getThemeColorValue(theme, style.background) : undefined,
		borderColor: style.border?.color ? getThemeColorValue(theme, style.border.color) : undefined,
		borderStyle: style.border
			? (getThemeBorderStyleValue(theme, style.border.style) ?? undefined)
			: undefined,
		display: style.display,
		flexDirection: style.direction,
		flexGrow: style.grow,
		flexShrink: style.shrink,
		gap: style.gap,
		height: style.height,
		justifyContent: style.justify ? JUSTIFY_MAP[style.justify] : undefined,
		marginBottom: resolveAbsoluteMargin(style.margin.bottom, style.bottom, style.position),
		marginLeft: resolveAbsoluteMargin(style.margin.left, style.left, style.position),
		marginRight: resolveAbsoluteMargin(style.margin.right, style.right, style.position),
		marginTop: resolveAbsoluteMargin(style.margin.top, style.top, style.position),
		minHeight: style.minHeight,
		minWidth: style.minWidth,
		paddingBottom: style.padding.bottom,
		paddingLeft: style.padding.left,
		paddingRight: style.padding.right,
		paddingTop: style.padding.top,
		position: style.position,
		width: style.width
	}
}

function toTextProps(
	theme: CompileInput<StyleTarget>["theme"],
	style: CompiledStyle<StyleTarget>["normalized"]
): InkTextProps {
	return {
		backgroundColor: style.background ? getThemeColorValue(theme, style.background) : undefined,
		bold: style.bold,
		color: style.color ? getThemeColorValue(theme, style.color) : undefined,
		dimColor: style.dim,
		inverse: style.inverse,
		italic: style.italic,
		underline: style.underline,
		wrap: style.wrap
	}
}

function createCompileKey<Target extends StyleTarget>(
	input: CompileInput<Target>,
	normalized: CompiledStyle<Target>["normalized"]
): CompiledStyle<Target>["key"] {
	return createNormalizedStyleKey([
		input.target,
		normalized,
		input.theme.borderStyles,
		input.theme.colors
	])
}

function hasUnsupportedBoxConstraints(style: CompiledStyle<"box">["normalized"]) {
	return style.maxHeight !== undefined || style.maxWidth !== undefined
}

function compileBox(input: CompileInput<"box">): CompileResult<CompiledStyle<"box">> {
	const merged = mergeCompileLayers<BoxStyle>([
		{
			label: "style",
			style: input.style
		},
		{
			label: "semantic",
			style: input.semanticStyle
		}
	])
	const normalized = normalizeStyle(input.theme, "box", merged.style)
	if (normalized.isErr()) {
		return err(
			createCompilerError("compiler_invalid_style", normalized.error.message, {
				cause: normalized.error,
				style: merged.style,
				target: input.target
			})
		)
	}

	if (hasUnsupportedBoxConstraints(normalized.value)) {
		return err(
			createCompilerError(
				"compiler_unsupported_target",
				"Box targets do not support maxWidth or maxHeight.",
				{
					style: merged.style,
					target: input.target
				}
			)
		)
	}

	const key = createCompileKey(input, normalized.value)
	return ok(
		Object.freeze({
			boxProps: Object.freeze(toBoxProps(input.theme, normalized.value)),
			diagnostics: merged.diagnostics satisfies readonly CompileDiagnostic[],
			key,
			normalized: normalized.value,
			textProps: Object.freeze(toTextProps(input.theme, normalized.value))
		})
	)
}

function compileText(input: CompileInput<"text">): CompileResult<CompiledStyle<"text">> {
	const merged = mergeCompileLayers<TextStyle>([
		{
			label: "style",
			style: input.style
		},
		{
			label: "semantic",
			style: input.semanticStyle
		}
	])
	const normalized = normalizeStyle(input.theme, "text", merged.style)
	if (normalized.isErr()) {
		return err(
			createCompilerError("compiler_invalid_style", normalized.error.message, {
				cause: normalized.error,
				style: merged.style,
				target: input.target
			})
		)
	}

	const key = createCompileKey(input, normalized.value)
	return ok(
		Object.freeze({
			boxProps: undefined,
			diagnostics: merged.diagnostics satisfies readonly CompileDiagnostic[],
			key,
			normalized: normalized.value,
			textProps: Object.freeze(toTextProps(input.theme, normalized.value))
		})
	)
}

function compileInternal(input: CompileInput): CompileResult<CompiledStyle> {
	return input.target === "box" ? compileBox(input) : compileText(input)
}

/**
 * Compiles typed style input into canonical Ink props.
 */
export function compileStyle(
	input: CompileInput<"box">,
	cache?: CompileCache
): CompileResult<CompiledStyle<"box">>
export function compileStyle(
	input: CompileInput<"text">,
	cache?: CompileCache
): CompileResult<CompiledStyle<"text">>
export function compileStyle(
	input: CompileInput,
	cache?: CompileCache
): CompileResult<CompiledStyle> {
	const preview = compileInternal(input)
	if (preview.isErr()) {
		return preview
	}

	if (!cache) {
		return preview
	}

	const cached = cache.get(preview.value.key)
	return cached
		? ok({
				...cached,
				diagnostics: preview.value.diagnostics
			})
		: ok(cache.set(preview.value.key, preview.value))
}

/**
 * Compiles a recipe selection and optional consumer style overrides in one pass.
 */
export function compileRecipe<
	Target extends StyleTarget,
	Variants extends Record<string, readonly string[]>
>(
	input: CompileRecipeInput<Target, Variants>,
	cache?: CompileCache
): CompileResult<CompiledStyle<Target>> {
	const recipeStyle = resolveRecipe(input.recipe, input.selection)
	if (recipeStyle.isErr()) {
		return err(
			createCompilerError("compiler_missing_recipe", recipeStyle.error.message, {
				cause: recipeStyle.error
			})
		)
	}

	if (input.target === "box") {
		const merged = mergeCompileLayers<BoxStyle>([
			{
				label: "recipe",
				style: {
					...recipeStyle.value,
					...input.recipeStyle
				}
			},
			{
				label: "style",
				style: input.style
			}
		])

		return compileStyle(
			{
				...input,
				semanticStyle: input.semanticStyle,
				style: merged.style,
				target: "box"
			},
			cache
		) as CompileResult<CompiledStyle<Target>>
	}

	const merged = mergeCompileLayers<TextStyle>([
		{
			label: "recipe",
			style: {
				...recipeStyle.value,
				...input.recipeStyle
			}
		},
		{
			label: "style",
			style: input.style
		}
	])

	return compileStyle(
		{
			...input,
			semanticStyle: input.semanticStyle,
			style: merged.style,
			target: "text"
		},
		cache
	) as CompileResult<CompiledStyle<Target>>
}

export const compileToInkProps = compileStyle
