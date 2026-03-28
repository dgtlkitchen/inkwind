import { err } from "neverthrow"
import { createAppError } from "../errors/create.ts"
import type { AnimationError } from "./types.ts"

/**
 * Creates an animation-scoped error payload.
 */
export function createAnimationError(
	code: AnimationError["code"],
	message: string,
	context?: AnimationError["context"]
): AnimationError {
	return createAppError({
		code,
		context,
		message,
		module: "animation"
	}) as AnimationError
}

export function errAnimation(
	code: AnimationError["code"],
	message: string,
	context?: AnimationError["context"]
) {
	return err(createAnimationError(code, message, context))
}
