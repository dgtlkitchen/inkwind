import { err, ok } from "neverthrow"
import { resolveSpacingToken } from "../../tokens/theme.ts"
import type { InkwindTheme } from "../../tokens/types.ts"
import {
	errConflictingStyleMode,
	errInvalidStyleField,
	errMissingStyleTokenAlias,
	errUnsupportedStyleTarget
} from "../errors.ts"
import { NON_NEGATIVE_SPACING_FIELDS, TEXT_STYLE_FIELDS } from "../style/fields.ts"
import type {
	BaseStyle,
	BoxStyle,
	InkWrapMode,
	NormalizedStyle,
	ResolvedSpacingFields,
	SpacingValue,
	StyleTarget,
	StylingResult,
	TextStyle
} from "../types/index.ts"

const TEXT_LAYOUT_FIELDS = [
	"align",
	"border",
	"bottom",
	"direction",
	"display",
	"gap",
	"grow",
	"height",
	"inset",
	"justify",
	"left",
	"margin",
	"marginX",
	"marginY",
	"maxHeight",
	"maxWidth",
	"minHeight",
	"minWidth",
	"padding",
	"paddingX",
	"paddingY",
	"position",
	"right",
	"shrink",
	"top",
	"width"
] as const satisfies readonly (keyof BaseStyle)[]

function isNonNegativeSpacingField(field: keyof ResolvedSpacingFields) {
	return NON_NEGATIVE_SPACING_FIELDS.includes(field as (typeof NON_NEGATIVE_SPACING_FIELDS)[number])
}

function resolveSpacing(
	theme: InkwindTheme,
	field: keyof ResolvedSpacingFields,
	value: SpacingValue | undefined
) {
	if (value === undefined) {
		return ok(undefined)
	}

	if (typeof value === "number") {
		if (!Number.isFinite(value)) {
			return errInvalidStyleField(String(field), value, "Spacing values must be finite numbers.")
		}

		if (isNonNegativeSpacingField(field) && value < 0) {
			return errInvalidStyleField(String(field), value, "This spacing field must be non-negative.")
		}

		return ok(value)
	}

	return resolveSpacingToken(theme, value)
		.andThen((resolved) =>
			isNonNegativeSpacingField(field) && resolved < 0
				? errInvalidStyleField(String(field), value, "This spacing field must be non-negative.")
				: ok(resolved)
		)
		.mapErr((error) => errMissingStyleTokenAlias(String(field), value, error.context).error)
}

function resolveSpacingFields(
	theme: InkwindTheme,
	source: BaseStyle
): StylingResult<ResolvedSpacingFields> {
	const resolved: ResolvedSpacingFields = {}
	const fields = [
		{
			key: "padding",
			value: source.padding
		},
		{
			key: "paddingInline",
			value: source.paddingX
		},
		{
			key: "paddingBlock",
			value: source.paddingY
		},
		{
			key: "margin",
			value: source.margin
		},
		{
			key: "marginInline",
			value: source.marginX
		},
		{
			key: "marginBlock",
			value: source.marginY
		},
		{
			key: "inset",
			value: source.inset
		},
		{
			key: "gap",
			value: source.gap
		},
		{
			key: "top",
			value: source.top
		},
		{
			key: "right",
			value: source.right
		},
		{
			key: "bottom",
			value: source.bottom
		},
		{
			key: "left",
			value: source.left
		}
	] satisfies readonly {
		readonly key: keyof ResolvedSpacingFields
		readonly value: SpacingValue | undefined
	}[]

	for (const field of fields) {
		const result = resolveSpacing(theme, field.key, field.value)
		if (result.isErr()) {
			return err(result.error)
		}

		resolved[field.key] = result.value
	}

	return ok(resolved)
}

function hasPositionOffsets(source: BaseStyle) {
	return (
		source.top !== undefined ||
		source.right !== undefined ||
		source.bottom !== undefined ||
		source.left !== undefined ||
		source.inset !== undefined
	)
}

function hasDefinedField<Key extends keyof BaseStyle>(source: BaseStyle, fields: readonly Key[]) {
	return fields.some((field) => source[field] !== undefined)
}

function validateStyleSource(target: StyleTarget, source: BaseStyle): StylingResult<void> {
	if (target === "box" && hasDefinedField(source, TEXT_STYLE_FIELDS)) {
		return errUnsupportedStyleTarget(target, source, "Box targets do not support text-only fields.")
	}

	if (target === "text" && hasDefinedField(source, TEXT_LAYOUT_FIELDS)) {
		return errUnsupportedStyleTarget(
			target,
			source,
			"Text targets do not support layout-only fields."
		)
	}

	if (hasPositionOffsets(source) && source.position !== "absolute") {
		return errConflictingStyleMode('Position offsets require `position: "absolute"`.', {
			style: source
		})
	}

	return ok(undefined)
}

function normalizeEdges(
	axisValue: number | undefined,
	blockValue: number | undefined,
	inlineValue: number | undefined
) {
	return {
		bottom: blockValue ?? axisValue,
		left: inlineValue ?? axisValue,
		right: inlineValue ?? axisValue,
		top: blockValue ?? axisValue
	}
}

function resolveTextWrap(
	source: Pick<BaseStyle, "truncate" | "wrap">
): StylingResult<InkWrapMode | undefined> {
	if (source.wrap !== undefined && source.truncate !== undefined) {
		return errConflictingStyleMode("`wrap` and `truncate` cannot be combined.", {
			style: source
		})
	}

	if (source.wrap === true || source.wrap === "wrap") {
		return ok("wrap")
	}

	switch (source.truncate) {
		case true:
			return ok("truncate")
		case "end":
			return ok("truncate-end")
		case "middle":
			return ok("truncate-middle")
		case "start":
			return ok("truncate-start")
		default:
			return ok(undefined)
	}
}

function buildStyle<Target extends StyleTarget>(
	source: BaseStyle,
	spacing: ResolvedSpacingFields,
	target: Target,
	wrap: InkWrapMode | undefined
): NormalizedStyle<Target> {
	return {
		align: source.align,
		background: source.background,
		bold: source.bold,
		border: source.border,
		bottom: spacing.bottom ?? spacing.inset,
		color: source.color,
		dim: source.dim,
		direction: source.direction,
		display: source.display,
		gap: spacing.gap,
		grow: source.grow,
		height: source.height,
		inverse: source.inverse,
		italic: source.italic,
		justify: source.justify,
		left: spacing.left ?? spacing.inset,
		margin: normalizeEdges(spacing.margin, spacing.marginBlock, spacing.marginInline),
		maxHeight: source.maxHeight,
		maxWidth: source.maxWidth,
		minHeight: source.minHeight,
		minWidth: source.minWidth,
		padding: normalizeEdges(spacing.padding, spacing.paddingBlock, spacing.paddingInline),
		position: source.position,
		right: spacing.right ?? spacing.inset,
		shrink: source.shrink,
		target,
		top: spacing.top ?? spacing.inset,
		underline: source.underline,
		width: source.width,
		wrap
	}
}

/**
 * Normalizes shorthand style input into stable compiler-ready fields.
 */
export function normalizeStyle(
	theme: InkwindTheme,
	target: "box",
	style?: BoxStyle
): StylingResult<NormalizedStyle<"box">>
export function normalizeStyle(
	theme: InkwindTheme,
	target: "text",
	style?: TextStyle
): StylingResult<NormalizedStyle<"text">>
export function normalizeStyle(
	theme: InkwindTheme,
	target: StyleTarget,
	style?: BoxStyle | TextStyle
): StylingResult<NormalizedStyle> {
	const source: BaseStyle = style ?? {}
	const validation = validateStyleSource(target, source)
	if (validation.isErr()) {
		return err(validation.error)
	}

	const wrap = resolveTextWrap(source)
	if (wrap.isErr()) {
		return err(wrap.error)
	}

	return resolveSpacingFields(theme, source).map((spacing) =>
		buildStyle(source, spacing, target, wrap.value)
	)
}
