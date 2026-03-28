import { err } from "neverthrow"
import {
	fromTokenUnknown,
	getBorderStyle,
	getButtonTone,
	getComponentRole,
	getComponentSize,
	getComponentState,
	getIntentTokens,
	getMotion,
	getMotionRole,
	getPlacementOffset,
	getRadius,
	getSpacing,
	getSpacingAlias,
	getSurfaceElevation,
	getTextRole,
	getThemeColor
} from "./errors.ts"
import { defaultTheme } from "./registry.ts"
import type {
	BorderStyleToken,
	ButtonToneToken,
	ComponentRole,
	ComponentSizeToken,
	ComponentStateToken,
	InkwindTheme,
	InkwindThemeOverrides,
	IntentTone,
	MotionRole,
	MotionToken,
	PlacementOffsetToken,
	RadiusToken,
	SpacingAlias,
	SpacingToken,
	SurfaceElevation,
	ThemeRole,
	TokenResult,
	TokenTextStyle,
	TypographyRole
} from "./types.ts"

function isRecord(value: unknown): value is Record<string, unknown> {
	return value !== null && typeof value === "object" && !Array.isArray(value)
}

function cloneValue<Value>(value: Value): Value {
	if (!isRecord(value)) {
		return value
	}

	return Object.fromEntries(
		Object.entries(value).map(([key, entry]) => [
			key,
			cloneValue(entry)
		])
	) as Value
}

function mergeValue(target: Record<string, unknown>, source: Record<string, unknown>) {
	for (const [key, entry] of Object.entries(source)) {
		if (entry === undefined) {
			continue
		}

		if (isRecord(target[key]) && isRecord(entry)) {
			mergeValue(target[key] as Record<string, unknown>, entry)
			continue
		}

		target[key] = cloneValue(entry)
	}
}

/**
 * Creates a consumer theme by deep-merging the canonical package theme.
 */
export function createTheme(overrides?: InkwindThemeOverrides): InkwindTheme {
	return createThemeResult(overrides).match(
		(theme) => theme,
		() => cloneValue(defaultTheme)
	)
}

export function createThemeResult(overrides?: InkwindThemeOverrides): TokenResult<InkwindTheme> {
	const theme = cloneValue(defaultTheme)
	try {
		if (overrides) {
			mergeValue(theme as Record<string, unknown>, overrides as Record<string, unknown>)
		}

		return getThemeColor(theme, "text").map(() => theme)
	} catch (error) {
		return err(fromTokenUnknown(error, "Theme merge failed."))
	}
}

export const resolveBorderStyleToken = getBorderStyle
export const resolveButtonTone = getButtonTone
export const resolveColorToken = getThemeColor
export const resolveComponentRole = getComponentRole
export const resolveComponentSize = getComponentSize
export const resolveComponentState = getComponentState
export const resolveIntentTone = getIntentTokens
export const resolveMotionRole = getMotionRole
export const resolveMotionToken = getMotion
export const resolvePlacementOffsetToken = getPlacementOffset
export const resolveRadiusToken = getRadius
export const resolveSpacingAlias = getSpacingAlias
export const resolveSpacingToken = getSpacing
export const resolveSurfaceElevation = getSurfaceElevation
export const resolveTextRole = getTextRole

export function getThemeBorderStyleValue(theme: InkwindTheme, token: BorderStyleToken) {
	return theme.borderStyles[token]
}

export function getThemeButtonToneValue(theme: InkwindTheme, tone: ButtonToneToken) {
	return theme.component.button[tone]
}

export function getThemeColorValue(theme: InkwindTheme, role: ThemeRole) {
	return theme.colors[role]
}

export function getThemeComponentRoleValue(theme: InkwindTheme, role: ComponentRole) {
	return theme.component[role]
}

export function getThemeComponentSizeValue(theme: InkwindTheme, size: ComponentSizeToken) {
	return theme.component.sizes[size]
}

export function getThemeComponentStateValue(theme: InkwindTheme, state: ComponentStateToken) {
	return theme.component.states[state]
}

export function getThemeIntentValue(theme: InkwindTheme, intent: IntentTone) {
	return theme.intents[intent]
}

export function getThemeMotionRoleValue(theme: InkwindTheme, role: MotionRole) {
	return theme.motionRoles[role]
}

export function getThemeMotionValue(theme: InkwindTheme, token: MotionToken) {
	return theme.motion[token]
}

export function getThemePlacementValue(theme: InkwindTheme, token: PlacementOffsetToken) {
	return theme.placement[token]
}

export function getThemeRadiusValue(theme: InkwindTheme, token: RadiusToken) {
	return theme.radii[token]
}

export function getThemeSpacingAliasValue(theme: InkwindTheme, alias: SpacingAlias) {
	return theme.spacingAliases[alias]
}

export function getThemeSpacingValue(theme: InkwindTheme, token: SpacingToken) {
	return theme.spacing[token]
}

export function getThemeSurfaceElevationValue(theme: InkwindTheme, elevation: SurfaceElevation) {
	return theme.component.surfaceElevation[elevation]
}

export function getThemeTextValue(theme: InkwindTheme, role: TypographyRole): TokenTextStyle {
	return theme.text[role]
}
