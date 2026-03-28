import type { AppError } from "../types.ts"
import { serializeValue } from "./utils.ts"

/**
 * Returns a plain JSON-safe snapshot for structured diagnostics.
 */
export function serializeError(error: AppError): Record<string, unknown> {
	const nextError: Record<string, unknown> = {
		code: error.code,
		message: error.message,
		module: error.module,
		retryable: error.retryable
	}

	const cause = serializeValue(error.cause)
	if (cause !== undefined) {
		nextError.cause = cause
	}

	const context = serializeValue(error.context)
	if (context !== undefined) {
		nextError.context = context
	}

	return nextError
}
