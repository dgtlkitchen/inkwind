import { okAsync } from "neverthrow"
import { fromMaybeAsyncThrowable } from "../../../errors/adapters.ts"
import { createAppError } from "../../../errors/create.ts"
import type { InputError, InputProps, InputResultAsync } from "./types.ts"

/**
 * Creates an input-scoped error payload.
 */
function createInputError(
	code: InputError["code"],
	message: string,
	context?: InputError["context"]
): InputError {
	return createAppError({
		code,
		context,
		message,
		module: "input"
	}) as InputError
}

function fromInputThrowable<Args extends readonly unknown[], Value>(
	fn: (...args: Args) => Value | PromiseLike<Value>,
	code: InputError["code"],
	message: string,
	context?: InputError["context"]
): (...args: Args) => InputResultAsync<Awaited<Value>> {
	return fromMaybeAsyncThrowable(fn, {
		code,
		context,
		message,
		module: "input"
	}) as (...args: Args) => InputResultAsync<Awaited<Value>>
}

function runInputChange(onChange: InputProps["onChange"], value: string): InputResultAsync<void> {
	if (!onChange) {
		return okAsync(undefined) as InputResultAsync<void>
	}

	return fromInputThrowable(onChange, "input_change_failed", "Input onChange callback failed.", {
		phase: "change",
		value
	})(value)
}

function runInputSubmit(onSubmit: InputProps["onSubmit"], value: string): InputResultAsync<void> {
	if (!onSubmit) {
		return okAsync(undefined) as InputResultAsync<void>
	}

	return fromInputThrowable(onSubmit, "input_submit_failed", "Input onSubmit callback failed.", {
		phase: "submit",
		value
	})(value)
}

export { createInputError, runInputChange, runInputSubmit }
