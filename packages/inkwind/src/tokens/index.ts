export { motionAliases, motionRoles } from "./animation/descriptors.ts"
export { borderStyles, radii } from "./border/descriptors.ts"
export {
	accentColorScales,
	grayColorScales,
	themeColorRoles
} from "./color/descriptors.ts"
export { componentRoles, intentRoleAliases } from "./component/descriptors.ts"
export { placementOffsets } from "./layout/descriptors.ts"
export { defaultTheme } from "./registry.ts"
export { spacingAliases, spacingScale } from "./spacing/descriptors.ts"
export { typographyRoles } from "./text/descriptors.ts"
export {
	createTheme,
	createThemeResult,
	getThemeBorderStyleValue,
	getThemeButtonToneValue,
	getThemeColorValue,
	getThemeComponentRoleValue,
	getThemeComponentSizeValue,
	getThemeComponentStateValue,
	getThemeIntentValue,
	getThemeMotionRoleValue,
	getThemeMotionValue,
	getThemePlacementValue,
	getThemeRadiusValue,
	getThemeSpacingAliasValue,
	getThemeSpacingValue,
	getThemeSurfaceElevationValue,
	getThemeTextValue,
	resolveBorderStyleToken,
	resolveButtonTone,
	resolveColorToken,
	resolveComponentRole,
	resolveComponentSize,
	resolveComponentState,
	resolveIntentTone,
	resolveMotionRole,
	resolveMotionToken,
	resolvePlacementOffsetToken,
	resolveRadiusToken,
	resolveSpacingAlias,
	resolveSpacingToken,
	resolveSurfaceElevation,
	resolveTextRole
} from "./theme.ts"
export type {
	AccentColor,
	AnsiColor,
	BorderStyleToken,
	BrightColor,
	ButtonToneToken,
	ColorStep,
	ComponentRole,
	ComponentSizeToken,
	ComponentStateToken,
	GrayColor,
	InkwindTheme,
	InkwindThemeOverrides,
	IntentTone,
	MotionEasing,
	MotionRole,
	MotionToken,
	PlacementOffsetToken,
	RadiusToken,
	SpacingAlias,
	SpacingToken,
	SurfaceElevation,
	TerminalColor,
	ThemeRole,
	TokenError,
	TokenErrorCode,
	TokenResult,
	TokenTextStyle,
	TypographyRole
} from "./types.ts"
