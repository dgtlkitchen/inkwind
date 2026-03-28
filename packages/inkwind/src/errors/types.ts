import type { Result, ResultAsync } from "neverthrow"

/**
 * Shared package error payload carried through neverthrow boundaries.
 */
export type AppError = Error & {
	code: string
	module: string
	context?: Record<string, unknown>
	retryable: boolean
}

/**
 * Constructor input for `createAppError`.
 */
export type AppErrorInput = {
	readonly cause?: unknown
	readonly code: string
	readonly context?: Record<string, unknown>
	readonly message: string
	readonly module: string
	readonly retryable?: boolean
}

/**
 * Local result vocabulary used throughout the library internals.
 */
export type AppResult<Value, Failure extends AppError = AppError> = Result<Value, Failure>

/**
 * Async result vocabulary used throughout the library internals.
 */
export type AppResultAsync<Value, Failure extends AppError = AppError> = ResultAsync<Value, Failure>
