import {
	err,
	errAsync,
	ok,
	type Result,
	ResultAsync,
	fromAsyncThrowable as wrapAsyncThrowable
} from "neverthrow"
import { isRecord } from "../foundation/invariants.ts"
import { createAppError } from "./create.ts"
import type { AppError, AppErrorInput } from "./types.ts"

function isAppError(value: Error): value is AppError {
	return (
		typeof (value as Partial<AppError>).code === "string" &&
		typeof (value as Partial<AppError>).module === "string" &&
		typeof (value as Partial<AppError>).retryable === "boolean"
	)
}

function hasErrorMetadata(value: Error): value is Error &
	Partial<AppError> & {
		context?: unknown
	} {
	return "code" in value && "module" in value
}

function hasForeignErrorShape(value: unknown): value is {
	message: string
} & Partial<AppError> & {
		context?: unknown
	} {
	return isRecord(value) && typeof value.message === "string"
}

function normalizeForeignError(
	input: Omit<AppErrorInput, "cause">,
	value:
		| (Error &
				Partial<AppError> & {
					context?: unknown
				})
		| ({
				message: string
		  } & Partial<AppError> & {
					context?: unknown
				})
) {
	return createAppError({
		...input,
		cause: value,
		code: typeof value.code === "string" ? value.code : input.code,
		context: isRecord(value.context) ? value.context : input.context,
		message: value.message,
		module: typeof value.module === "string" ? value.module : input.module,
		retryable: typeof value.retryable === "boolean" ? value.retryable : input.retryable
	})
}

/**
 * Coerces `unknown` values into the package error contract.
 */
export function fromUnknownError(input: Omit<AppErrorInput, "cause">, value: unknown): AppError {
	if (value instanceof Error) {
		if (isAppError(value)) {
			return value
		}

		if (hasErrorMetadata(value)) {
			return normalizeForeignError(input, value)
		}
	}

	if (hasForeignErrorShape(value)) {
		return normalizeForeignError(input, value)
	}

	return createAppError({
		...input,
		cause: value
	})
}

/**
 * Wraps a throwy sync function into a typed result boundary.
 */
export function fromThrowable<Args extends readonly unknown[], Value>(
	fn: (...args: Args) => Value,
	input: Omit<AppErrorInput, "cause">
): (...args: Args) => Result<Value, AppError> {
	return (...args: Args) => {
		try {
			return ok(fn(...args))
		} catch (error) {
			return err(fromUnknownError(input, error))
		}
	}
}

/**
 * Wraps a possibly async callback into a typed async result boundary.
 */
export function fromMaybeAsyncThrowable<Args extends readonly unknown[], Value>(
	fn: (...args: Args) => Value | PromiseLike<Value>,
	input: Omit<AppErrorInput, "cause">
): (...args: Args) => ResultAsync<Awaited<Value>, AppError> {
	return (...args: Args) => {
		try {
			return ResultAsync.fromPromise(Promise.resolve(fn(...args)), (error) =>
				fromUnknownError(input, error)
			)
		} catch (error) {
			return errAsync(fromUnknownError(input, error))
		}
	}
}

/**
 * Wraps a throwy async function into a typed async result boundary.
 */
export function fromAsyncThrowable<Args extends readonly unknown[], Value>(
	fn: (...args: Args) => Promise<Value>,
	input: Omit<AppErrorInput, "cause">
): (...args: Args) => ResultAsync<Value, AppError> {
	return wrapAsyncThrowable(fn, (error) => fromUnknownError(input, error))
}

/**
 * Wraps a promise into a typed async result boundary.
 */
export function fromPromise<Value>(promise: Promise<Value>, input: Omit<AppErrorInput, "cause">) {
	return ResultAsync.fromPromise(promise, (error) => fromUnknownError(input, error))
}
