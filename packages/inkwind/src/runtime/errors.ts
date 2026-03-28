import { err } from "neverthrow"
import { createAppError } from "../errors/create.ts"
import type { RuntimeError } from "./types.ts"

/**
 * Creates a runtime-scoped error payload.
 */
export function createRuntimeError(
	code: RuntimeError["code"],
	message: string,
	context?: Record<string, unknown>
): RuntimeError {
	return createAppError({
		code,
		context,
		message,
		module: "runtime"
	}) as RuntimeError
}

export function errRuntime(
	code: RuntimeError["code"],
	message: string,
	context?: Record<string, unknown>
) {
	return err(createRuntimeError(code, message, context))
}
