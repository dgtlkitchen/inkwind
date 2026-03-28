import type {
	BorderStyleToken,
	ButtonToneToken,
	ComponentRole,
	ComponentSizeToken,
	ComponentStateToken,
	IntentTone,
	MotionRole,
	MotionToken,
	PlacementOffsetToken,
	SpacingToken,
	SurfaceElevation,
	TokenErrorCode,
	TypographyRole
} from "../../../../src/tokens/types.ts"

const tokenResultCases = [
	{
		expectedCode: "token_missing_spacing" as const,
		kind: "spacing",
		name: "resolveSpacingToken returns typed errors for unknown spacing tokens",
		spacingToken: "13" as SpacingToken
	},
	{
		expectedCode: "token_missing_spacing_alias" as const,
		kind: "spacingAlias",
		name: "resolveSpacingAlias returns typed errors for unknown aliases",
		spacingAlias: "ghost-gap"
	},
	{
		expectedCode: "token_missing_placement" as const,
		kind: "placement",
		name: "resolvePlacementOffsetToken returns typed errors for unknown placements",
		placement: "offset" as PlacementOffsetToken
	},
	{
		border: "etched" as BorderStyleToken,
		expectedCode: "token_missing_border_style" as const,
		kind: "border",
		name: "resolveBorderStyleToken returns typed errors for unknown border styles"
	},
	{
		expectedCode: "token_missing_intent" as const,
		intent: "critical" as IntentTone,
		kind: "intent",
		name: "resolveIntentTone returns typed errors for unknown intents"
	},
	{
		expectedCode: "token_missing_motion" as const,
		kind: "motion",
		motion: "warp" as MotionToken,
		name: "resolveMotionToken returns typed errors for unknown motion tokens"
	},
	{
		expectedCode: "token_missing_motion_role" as const,
		kind: "motionRole",
		motionRole: "hover" as MotionRole,
		name: "resolveMotionRole returns typed errors for unknown motion roles"
	},
	{
		expectedCode: "token_missing_button_tone" as const,
		kind: "buttonTone",
		name: "resolveButtonTone returns typed errors for unknown button tones",
		tone: "ghost" as ButtonToneToken
	},
	{
		componentRole: "loadingText" as ComponentRole,
		expectedCode: "token_missing_component_role" as const,
		kind: "componentRole",
		name: "resolveComponentRole returns typed errors for unknown component roles"
	},
	{
		componentSize: "xl" as ComponentSizeToken,
		expectedCode: "token_missing_component_size" as const,
		kind: "componentSize",
		name: "resolveComponentSize returns typed errors for unknown component sizes"
	},
	{
		componentState: "hover" as ComponentStateToken,
		expectedCode: "token_missing_component_state" as const,
		kind: "componentState",
		name: "resolveComponentState returns typed errors for unknown component states"
	},
	{
		elevation: "overlay" as SurfaceElevation,
		expectedCode: "token_missing_surface_elevation" as const,
		kind: "surfaceElevation",
		name: "resolveSurfaceElevation returns typed errors for unknown elevations"
	},
	{
		expectedCode: "token_missing_text_role" as const,
		kind: "textRole",
		name: "resolveTextRole returns typed errors for unknown typography roles",
		textRole: "hero" as TypographyRole
	}
] as const

export function createTokenErrorCases() {
	return [
		{
			code: "token_missing_color" as TokenErrorCode,
			context: {
				role: "ghost"
			},
			message: "Unknown theme role: ghost",
			name: "createTokenError keeps token-scoped error payloads"
		}
	]
}

export function createTokenResultCases() {
	return [
		...tokenResultCases
	]
}
