import { err, ok } from "neverthrow"
import { createAppError } from "../errors/create.ts"
import type {
	BorderStyleToken,
	ButtonToneToken,
	ComponentRole,
	ComponentSizeToken,
	ComponentStateToken,
	InkwindTheme,
	IntentTone,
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
	TokenResult,
	TokenTextStyle,
	TypographyRole
} from "./types.ts"

function readToken<Value>(
	code: TokenError["code"],
	context: Record<string, unknown>,
	message: string,
	value: Value | undefined
): TokenResult<Value> {
	return value === undefined ? err(createTokenError(code, message, context)) : ok(value)
}

/**
 * Creates a token-scoped `AppError`.
 */
export function createTokenError(
	code: TokenError["code"],
	message: string,
	context?: Record<string, unknown>
): TokenError {
	return createAppError({
		code,
		context,
		message,
		module: "tokens"
	}) as TokenError
}

export function fromTokenUnknown(
	error: unknown,
	message = "Token resolution failed.",
	context?: Record<string, unknown>
): TokenError {
	if (error instanceof Error) {
		return createTokenError("token_invalid_theme", error.message, {
			cause: error,
			...context
		})
	}

	return createTokenError("token_invalid_theme", message, {
		cause: error,
		...context
	})
}

export function getThemeColor(theme: InkwindTheme, role: ThemeRole): TokenResult<TerminalColor> {
	return readToken(
		"token_missing_color",
		{
			role
		},
		`Unknown theme role: ${role}`,
		theme.colors[role]
	)
}

export function getSpacing(theme: InkwindTheme, token: SpacingToken): TokenResult<number> {
	return readToken(
		"token_missing_spacing",
		{
			token
		},
		`Unknown spacing token: ${token}`,
		theme.spacing[token]
	)
}

export function getSpacingAlias(
	theme: InkwindTheme,
	alias: SpacingAlias
): TokenResult<SpacingToken> {
	return readToken(
		"token_missing_spacing_alias",
		{
			alias
		},
		`Unknown spacing alias: ${alias}`,
		theme.spacingAliases[alias]
	)
}

export function getPlacementOffset(
	theme: InkwindTheme,
	token: PlacementOffsetToken
): TokenResult<number> {
	return readToken(
		"token_missing_placement",
		{
			token
		},
		`Unknown placement token: ${token}`,
		theme.placement[token]
	)
}

export function getBorderStyle(
	theme: InkwindTheme,
	token: BorderStyleToken
): TokenResult<InkwindTheme["borderStyles"][BorderStyleToken]> {
	if (!(token in theme.borderStyles)) {
		return err(
			createTokenError("token_missing_border_style", `Unknown border style token: ${token}`, {
				token
			})
		)
	}

	return ok(theme.borderStyles[token])
}

export function getRadius(
	theme: InkwindTheme,
	token: RadiusToken
): TokenResult<InkwindTheme["radii"][RadiusToken]> {
	return readToken(
		"token_missing_radius",
		{
			token
		},
		`Unknown radius token: ${token}`,
		theme.radii[token]
	)
}

export function getIntentTokens(
	theme: InkwindTheme,
	intent: IntentTone
): TokenResult<InkwindTheme["intents"][IntentTone]> {
	return readToken(
		"token_missing_intent",
		{
			intent
		},
		`Unknown intent tone: ${intent}`,
		theme.intents[intent]
	)
}

export function getMotion(
	theme: InkwindTheme,
	token: MotionToken
): TokenResult<InkwindTheme["motion"][MotionToken]> {
	return readToken(
		"token_missing_motion",
		{
			token
		},
		`Unknown motion token: ${token}`,
		theme.motion[token]
	)
}

export function getMotionRole(theme: InkwindTheme, role: MotionRole): TokenResult<MotionToken> {
	return readToken(
		"token_missing_motion_role",
		{
			role
		},
		`Unknown motion role: ${role}`,
		theme.motionRoles[role]
	)
}

export function getButtonTone(
	theme: InkwindTheme,
	tone: ButtonToneToken
): TokenResult<InkwindTheme["component"]["button"][ButtonToneToken]> {
	return readToken(
		"token_missing_button_tone",
		{
			tone
		},
		`Unknown button tone token: ${tone}`,
		theme.component.button[tone]
	)
}

export function getComponentRole(theme: InkwindTheme, role: ComponentRole): TokenResult<ThemeRole> {
	return readToken(
		"token_missing_component_role",
		{
			role
		},
		`Unknown component role: ${role}`,
		theme.component[role]
	)
}

export function getComponentSize(
	theme: InkwindTheme,
	size: ComponentSizeToken
): TokenResult<InkwindTheme["component"]["sizes"][ComponentSizeToken]> {
	return readToken(
		"token_missing_component_size",
		{
			size
		},
		`Unknown component size token: ${size}`,
		theme.component.sizes[size]
	)
}

export function getComponentState(
	theme: InkwindTheme,
	state: ComponentStateToken
): TokenResult<InkwindTheme["component"]["states"][ComponentStateToken]> {
	return readToken(
		"token_missing_component_state",
		{
			state
		},
		`Unknown component state token: ${state}`,
		theme.component.states[state]
	)
}

export function getSurfaceElevation(
	theme: InkwindTheme,
	elevation: SurfaceElevation
): TokenResult<ThemeRole> {
	return readToken(
		"token_missing_surface_elevation",
		{
			elevation
		},
		`Unknown surface elevation: ${elevation}`,
		theme.component.surfaceElevation[elevation]
	)
}

export function getTextRole(
	theme: InkwindTheme,
	role: TypographyRole
): TokenResult<TokenTextStyle> {
	return readToken(
		"token_missing_text_role",
		{
			role
		},
		`Unknown text role: ${role}`,
		theme.text[role]
	)
}
