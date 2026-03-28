import { err } from "neverthrow"
import { createAppError } from "../errors/create.ts"
import type { StyleTarget, StylingError } from "./types/index.ts"

/**
 * Creates a styling-scoped error payload.
 */
export function createStylingError(
	code: StylingError["code"],
	message: string,
	context?: Record<string, unknown>
): StylingError {
	return createAppError({
		code,
		context,
		message,
		module: "styling"
	}) as StylingError
}

export function errStyling(
	code: StylingError["code"],
	message: string,
	context?: Record<string, unknown>
) {
	return err(createStylingError(code, message, context))
}

export function errInvalidStyleField(
	field: string,
	value: unknown,
	message = `Style field "${field}" has an invalid value.`
) {
	return errStyling("styling_invalid_field_value", message, {
		field,
		value
	})
}

export function errConflictingStyleMode(message: string, context?: Record<string, unknown>) {
	return errStyling("styling_conflicting_style_mode", message, context)
}

export function errMissingStyleTokenAlias(
	field: string,
	token: string,
	context?: Record<string, unknown>
) {
	return errStyling(
		"styling_missing_token_alias",
		`Style field "${field}" references "${token}".`,
		{
			field,
			token,
			...context
		}
	)
}

export function errUnsupportedRecipeState(
	key: string,
	value: string,
	context?: Record<string, unknown>
) {
	return errStyling(
		"styling_unsupported_recipe_state",
		`Recipe variant "${key}=${value}" is not defined.`,
		{
			key,
			value,
			...context
		}
	)
}

export function errUnsupportedStyleTarget(
	target: StyleTarget,
	style: Record<string, unknown>,
	message: string
) {
	return errStyling("styling_unsupported_target", message, {
		style,
		target
	})
}
