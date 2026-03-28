import { okAsync } from "neverthrow"
import { fromMaybeAsyncThrowable } from "../../../errors/adapters.ts"
import { createAppError } from "../../../errors/create.ts"
import type { ButtonGroupError, ButtonGroupProps, ButtonGroupResultAsync } from "./types.ts"

function createButtonGroupError(
	code: ButtonGroupError["code"],
	message: string,
	context?: ButtonGroupError["context"]
): ButtonGroupError {
	return createAppError({
		code,
		context,
		message,
		module: "button-group"
	}) as ButtonGroupError
}

function fromButtonGroupThrowable<Args extends readonly unknown[], Value>(
	fn: (...args: Args) => Value | PromiseLike<Value>,
	code: ButtonGroupError["code"],
	message: string,
	context?: ButtonGroupError["context"]
): (...args: Args) => ButtonGroupResultAsync<Awaited<Value>> {
	return fromMaybeAsyncThrowable(fn, {
		code,
		context,
		message,
		module: "button-group"
	}) as (...args: Args) => ButtonGroupResultAsync<Awaited<Value>>
}

function runButtonGroupChange(
	onChange: ButtonGroupProps["onChange"],
	id: string | undefined
): ButtonGroupResultAsync<void> {
	if (!(onChange && id)) {
		return okAsync(undefined) as ButtonGroupResultAsync<void>
	}

	return fromButtonGroupThrowable(
		onChange,
		"button_group_change_failed",
		"ButtonGroup onChange callback failed.",
		{
			id,
			phase: "change"
		}
	)(id)
}

function runButtonGroupPress(
	onPress: ButtonGroupProps["onPress"],
	id: string
): ButtonGroupResultAsync<void> {
	if (!onPress) {
		return okAsync(undefined) as ButtonGroupResultAsync<void>
	}

	return fromButtonGroupThrowable(
		onPress,
		"button_group_press_failed",
		"ButtonGroup onPress callback failed.",
		{
			id,
			phase: "press"
		}
	)(id)
}

export { createButtonGroupError, runButtonGroupChange, runButtonGroupPress }
