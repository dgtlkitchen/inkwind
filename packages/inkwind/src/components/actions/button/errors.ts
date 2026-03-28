import { okAsync } from "neverthrow"
import { fromMaybeAsyncThrowable } from "../../../errors/adapters.ts"
import { createAppError } from "../../../errors/create.ts"
import type { ButtonError, ButtonProps, ButtonResultAsync } from "./types.ts"

/**
 * Creates a button-scoped error payload.
 */
function createButtonError(
	code: ButtonError["code"],
	message: string,
	context?: ButtonError["context"]
): ButtonError {
	return createAppError({
		code,
		context,
		message,
		module: "button"
	}) as ButtonError
}

function fromButtonThrowable<Args extends readonly unknown[], Value>(
	fn: (...args: Args) => Value | PromiseLike<Value>,
	code: ButtonError["code"],
	message: string,
	context?: ButtonError["context"]
): (...args: Args) => ButtonResultAsync<Awaited<Value>> {
	return fromMaybeAsyncThrowable(fn, {
		code,
		context,
		message,
		module: "button"
	}) as (...args: Args) => ButtonResultAsync<Awaited<Value>>
}

function runButtonPress(onPress: ButtonProps["onPress"]): ButtonResultAsync<void> {
	if (!onPress) {
		return okAsync(undefined) as ButtonResultAsync<void>
	}

	return fromButtonThrowable(onPress, "button_press_failed", "Button onPress callback failed.", {
		action: "press"
	})()
}

export { createButtonError, runButtonPress }
