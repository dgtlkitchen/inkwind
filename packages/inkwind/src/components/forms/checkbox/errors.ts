import { okAsync } from "neverthrow"
import { fromMaybeAsyncThrowable } from "../../../errors/adapters.ts"
import { createAppError } from "../../../errors/create.ts"
import type { CheckboxError, CheckboxProps, CheckboxResultAsync } from "./types.ts"

/**
 * Creates a checkbox-scoped error payload.
 */
function createCheckboxError(
	code: CheckboxError["code"],
	message: string,
	context?: CheckboxError["context"]
): CheckboxError {
	return createAppError({
		code,
		context,
		message,
		module: "checkbox"
	}) as CheckboxError
}

function fromCheckboxThrowable<Args extends readonly unknown[], Value>(
	fn: (...args: Args) => Value | PromiseLike<Value>,
	code: CheckboxError["code"],
	message: string,
	context?: CheckboxError["context"]
): (...args: Args) => CheckboxResultAsync<Awaited<Value>> {
	return fromMaybeAsyncThrowable(fn, {
		code,
		context,
		message,
		module: "checkbox"
	}) as (...args: Args) => CheckboxResultAsync<Awaited<Value>>
}

function runCheckboxToggle(
	onToggle: CheckboxProps["onToggle"],
	checked: boolean
): CheckboxResultAsync<void> {
	if (!onToggle) {
		return okAsync(undefined) as CheckboxResultAsync<void>
	}

	return fromCheckboxThrowable(
		onToggle,
		"checkbox_toggle_failed",
		"Checkbox onToggle callback failed.",
		{
			checked
		}
	)(checked)
}

export { createCheckboxError, runCheckboxToggle }
