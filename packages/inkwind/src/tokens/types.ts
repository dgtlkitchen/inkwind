import type { AppError, AppResult } from "../errors/types.ts"

type DeepPartial<Value> = {
	readonly [Key in keyof Value]?: Value[Key] extends Record<string, unknown>
		? DeepPartial<Value[Key]>
		: Value[Key]
}

/**
 * ANSI-safe base colors supported by Ink and Chalk across terminals.
 */
export type AnsiColor =
	| "black"
	| "blue"
	| "cyan"
	| "gray"
	| "green"
	| "magenta"
	| "red"
	| "white"
	| "yellow"

/**
 * Brighter ANSI variants for terminals with color depth support.
 */
export type BrightColor =
	| "blackBright"
	| "blueBright"
	| "cyanBright"
	| "greenBright"
	| "magentaBright"
	| "redBright"
	| "whiteBright"
	| "yellowBright"

/**
 * Extended terminal color string formats delegated to Chalk.
 */
export type TerminalColor =
	| AnsiColor
	| BrightColor
	| `#${string}`
	| `rgb(${number}, ${number}, ${number})`

export type AccentColor = "blue" | "cyan" | "green" | "magenta" | "red" | "yellow"

export type GrayColor = "gray" | "slate"

export type ColorStep = "1" | "2" | "3"

export type ThemeRole =
	| "accent"
	| "accentContrast"
	| "border"
	| "canvas"
	| "danger"
	| "dangerContrast"
	| "disabledText"
	| "focus"
	| "focusRing"
	| "info"
	| "infoContrast"
	| "indicator"
	| "solid"
	| "success"
	| "successContrast"
	| "surface"
	| "surfaceElevated"
	| "surfaceMuted"
	| "surfaceRaised"
	| "text"
	| "textMuted"
	| "textSubtle"
	| "track"
	| "warning"
	| "warningContrast"

export type IntentTone = "danger" | "info" | "neutral" | "success" | "warning"

export type ButtonToneToken = "accent" | IntentTone

export type ComponentRole = "disabledText" | "focusRing" | "mutedText"

/**
 * Canonical spacing scale shared by styling and component recipes.
 */
export type SpacingToken =
	| "-4"
	| "-3"
	| "-2"
	| "-1"
	| "0"
	| "1"
	| "2"
	| "3"
	| "4"
	| "5"
	| "6"
	| "8"
	| "10"
	| "12"

export type SpacingAlias =
	| "controlGap"
	| "modalInset"
	| "notificationOffset"
	| "overlayGap"
	| "viewportPadding"

/**
 * Semantic overlay geometry offsets used by runtime placement.
 */
export type PlacementOffsetToken =
	| "anchorGap"
	| "modalInset"
	| "none"
	| "notificationOffset"
	| "viewportPadding"

export type BorderStyleToken = "bold" | "double" | "none" | "round" | "single"

export type RadiusToken = "none" | "rounded" | "soft"

export type TypographyRole = "body" | "emphasis" | "heading" | "kbd" | "label" | "muted" | "subtle"

export type MotionToken = "fast" | "instant" | "normal" | "slow"

export type MotionEasing = "easeIn" | "easeInOut" | "easeOut" | "linear" | "spring"

export type MotionRole = "enter" | "exit" | "focus" | "selection"

export type SurfaceElevation = "base" | "raised"

export type ComponentSizeToken = "lg" | "md" | "sm"

export type ComponentStateToken = "default" | "disabled" | "selected"

export type TokenTextStyle = {
	readonly bold?: boolean
	readonly dim?: boolean
	readonly inverse?: boolean
	readonly underline?: boolean
}

/**
 * Canonical package theme consumed by styling, runtime, and component recipes.
 */
export type InkwindTheme = {
	readonly borderStyles: Record<BorderStyleToken, "bold" | "double" | "round" | "single" | null>
	readonly colors: Record<ThemeRole, TerminalColor>
	readonly component: {
		readonly button: Record<
			ButtonToneToken,
			{
				readonly border: ThemeRole
				readonly contrast: ThemeRole
				readonly solid: ThemeRole
			}
		>
		readonly disabledText: ThemeRole
		readonly focusRing: ThemeRole
		readonly mutedText: ThemeRole
		readonly sizes: Record<
			ComponentSizeToken,
			{
				readonly gap?: SpacingToken
				readonly paddingX: SpacingToken
				readonly paddingY?: SpacingToken
			}
		>
		readonly states: Record<
			ComponentStateToken,
			{
				readonly border?: ThemeRole
				readonly color?: ThemeRole
				readonly dim?: boolean
			}
		>
		readonly surfaceElevation: Record<"base" | "raised", ThemeRole>
	}
	readonly intents: Record<
		IntentTone,
		{
			readonly accent: ThemeRole
			readonly border: ThemeRole
			readonly surface: ThemeRole
			readonly text: ThemeRole
		}
	>
	readonly motion: Record<
		MotionToken,
		{
			readonly damping: number
			readonly duration: number
			readonly easing: MotionEasing
			readonly stiffness: number
		}
	>
	readonly motionRoles: Record<MotionRole, MotionToken>
	readonly placement: Record<PlacementOffsetToken, number>
	readonly radii: Record<
		RadiusToken,
		{
			readonly horizontal: number
			readonly vertical: number
		}
	>
	readonly spacing: Record<SpacingToken, number>
	readonly spacingAliases: Record<SpacingAlias, SpacingToken>
	readonly text: Record<TypographyRole, TokenTextStyle>
}

export type InkwindThemeOverrides = DeepPartial<InkwindTheme>

export type TokenErrorCode =
	| "token_missing_button_tone"
	| "token_missing_border_style"
	| "token_missing_color"
	| "token_missing_component_role"
	| "token_missing_component_size"
	| "token_missing_component_state"
	| "token_missing_intent"
	| "token_invalid_theme"
	| "token_missing_motion"
	| "token_missing_motion_role"
	| "token_missing_placement"
	| "token_missing_radius"
	| "token_missing_spacing"
	| "token_missing_spacing_alias"
	| "token_missing_surface_elevation"
	| "token_missing_text_role"

export type TokenError = AppError & {
	readonly code: TokenErrorCode
	readonly module: "tokens"
}

export type TokenResult<Value> = AppResult<Value, TokenError>
