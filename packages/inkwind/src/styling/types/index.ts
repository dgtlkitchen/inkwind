import type { AppError, AppResult } from "../../errors/types.ts"
import type { BorderStyleToken, SpacingToken, ThemeRole } from "../../tokens/types.ts"
import type { VariantSchema, VariantSelection } from "../variants/schema.ts"

type StyleInputMap = {
	readonly box: BoxStyle
	readonly mixed: BaseStyle
	readonly text: TextStyle
}

type PositionModeValue = "absolute" | "relative"
type WrapModeValue = "wrap"
type TruncateModeValue = "end" | "middle" | "start"

type InkWrapModeValue =
	| "truncate"
	| "truncate-end"
	| "truncate-middle"
	| "truncate-start"
	| WrapModeValue

type TextStyleFieldName =
	| "bold"
	| "color"
	| "dim"
	| "inverse"
	| "italic"
	| "truncate"
	| "underline"
	| "wrap"

type SharedStyle = {
	readonly align?: AlignItems
	readonly background?: ThemeRole
	readonly border?: BorderValue
	readonly color?: ThemeRole
	readonly dim?: boolean
	readonly direction?: Direction
	readonly display?: "flex" | "none"
	readonly gap?: SpacingValue
	readonly grow?: number
	readonly height?: SizeValue
	readonly italic?: boolean
	readonly justify?: JustifyContent
	readonly margin?: SpacingValue
	readonly marginX?: SpacingValue
	readonly marginY?: SpacingValue
	readonly maxHeight?: SizeValue
	readonly maxWidth?: SizeValue
	readonly minHeight?: SizeValue
	readonly minWidth?: SizeValue
	readonly padding?: SpacingValue
	readonly paddingX?: SpacingValue
	readonly paddingY?: SpacingValue
	readonly shrink?: number
	readonly width?: SizeValue
}

type TextOnlyStyle = {
	readonly bold?: boolean
	readonly inverse?: boolean
	readonly truncate?: boolean | TruncateModeValue
	readonly underline?: boolean
	readonly wrap?: boolean | WrapModeValue
}

type PositionStyle = {
	readonly bottom?: SpacingValue
	readonly inset?: SpacingValue
	readonly left?: SpacingValue
	readonly position?: PositionModeValue
	readonly right?: SpacingValue
	readonly top?: SpacingValue
}

export type StyleTarget = "box" | "text"

export type RecipeTarget = StyleTarget | "mixed"

/**
 * Cross-axis alignment values accepted by terminal flex containers.
 */
export type AlignItems = "center" | "end" | "start" | "stretch"

export type JustifyContent = "around" | "between" | "center" | "end" | "evenly" | "start"

export type Direction = "column" | "row"

export type SizeValue = number | `${number}%`

export type SpacingValue = SpacingToken | number

export type BorderValue = {
	readonly color?: ThemeRole
	readonly style: BorderStyleToken
}

/**
 * Terminal-aware style contract shared by primitives and mixed recipe output.
 */
export type BaseStyle = SharedStyle & TextOnlyStyle & PositionStyle

/**
 * Public position mode shared by absolute and relative terminal layout helpers.
 */
export type PositionMode = PositionModeValue

/**
 * Public wrap opt-in for text nodes.
 */
export type WrapMode = WrapModeValue

/**
 * Public truncate direction that normalizes into Ink's wrap prop values.
 */
export type TruncateMode = TruncateModeValue

export type InkWrapMode = InkWrapModeValue

export type TextStyleField = TextStyleFieldName

export type BoxStyle = Omit<BaseStyle, TextStyleFieldName>

export type FlexStyle = BoxStyle & {
	readonly direction?: Direction
}

export type TextStyle = Pick<BaseStyle, "background" | TextStyleFieldName>

/**
 * Public typed style input keyed by the rendering target.
 */
export type StyleInput<Target extends RecipeTarget> = StyleInputMap[Target]

export type NormalizedEdges = {
	readonly bottom?: number
	readonly left?: number
	readonly right?: number
	readonly top?: number
}

export type ResolvedSpacingFields = {
	bottom?: number
	gap?: number
	inset?: number
	left?: number
	margin?: number
	marginBlock?: number
	marginInline?: number
	padding?: number
	paddingBlock?: number
	paddingInline?: number
	right?: number
	top?: number
}

export type NormalizedStyle<Target extends StyleTarget = StyleTarget> = {
	readonly align?: AlignItems
	readonly background?: ThemeRole
	readonly border?: BorderValue
	readonly bottom?: number
	readonly bold?: boolean
	readonly color?: ThemeRole
	readonly dim?: boolean
	readonly direction?: Direction
	readonly display?: "flex" | "none"
	readonly gap?: number
	readonly grow?: number
	readonly height?: SizeValue
	readonly inverse?: boolean
	readonly italic?: boolean
	readonly justify?: JustifyContent
	readonly left?: number
	readonly margin: NormalizedEdges
	readonly maxHeight?: SizeValue
	readonly maxWidth?: SizeValue
	readonly minHeight?: SizeValue
	readonly minWidth?: SizeValue
	readonly padding: NormalizedEdges
	readonly position?: PositionModeValue
	readonly right?: number
	readonly shrink?: number
	readonly target: Target
	readonly top?: number
	readonly underline?: boolean
	readonly width?: SizeValue
	readonly wrap?: InkWrapModeValue
}

export type StylingErrorCode =
	| "styling_conflicting_style_mode"
	| "styling_invalid_field_value"
	| "styling_missing_token_alias"
	| "styling_unsupported_recipe_state"
	| "styling_unsupported_target"

export type StylingError = AppError & {
	readonly code: StylingErrorCode
	readonly module: "styling"
}

export type StylingResult<Value> = AppResult<Value, StylingError>

/**
 * Typed recipe descriptor format shared by components and compiler helpers.
 */
export type RecipeConfig<
	Target extends RecipeTarget = "box",
	Variants extends VariantSchema = VariantSchema
> = {
	readonly base?: StyleInput<Target>
	readonly compound?: readonly {
		readonly style: StyleInput<Target>
		readonly when: VariantSelection<Variants>
	}[]
	readonly defaults?: VariantSelection<Variants>
	readonly variants: {
		readonly [Key in keyof Variants]: Record<Variants[Key][number], StyleInput<Target>>
	}
}

export type RecipeDefinition<
	Target extends RecipeTarget = "box",
	Variants extends VariantSchema = VariantSchema
> = RecipeConfig<Target, Variants> & {
	readonly variantKeys: readonly (keyof Variants)[]
}

export type RecipeSelection<Variants extends VariantSchema> = VariantSelection<Variants>

/**
 * Variant input inferred directly from a concrete recipe definition.
 */
export type VariantInput<Recipe extends RecipeDefinition<RecipeTarget, VariantSchema>> =
	Recipe extends RecipeDefinition<RecipeTarget, infer Variants> ? RecipeSelection<Variants> : never
