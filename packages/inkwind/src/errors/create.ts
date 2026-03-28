import type { AppError, AppErrorInput } from "./types.ts"

/**
 * Creates a stable `AppError` payload without leaking raw thrown values.
 */
export function createAppError(input: AppErrorInput): AppError {
	const error = new Error(input.message, {
		cause: input.cause
	}) as AppError

	error.name = "InkwindError"
	error.code = input.code
	error.module = input.module
	error.context = input.context
	error.retryable = input.retryable ?? false
	return error
}
