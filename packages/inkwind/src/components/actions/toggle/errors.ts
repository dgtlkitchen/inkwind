import { okAsync } from "neverthrow"
import { fromMaybeAsyncThrowable } from "../../../errors/adapters.ts"
import { createAppError } from "../../../errors/create.ts"
import type { ToggleError, ToggleProps, ToggleResultAsync } from "./types.ts"

function createToggleError(
	code: ToggleError["code"],
	message: string,
	context?: ToggleError["context"]
): ToggleError {
	return createAppError({
		code,
		context,
		message,
		module: "toggle"
	}) as ToggleError
}

function runToggleChange(
	onToggle: ToggleProps["onToggle"],
	pressed: boolean
): ToggleResultAsync<void> {
	if (!onToggle) {
		return okAsync(undefined) as ToggleResultAsync<void>
	}

	return fromMaybeAsyncThrowable(onToggle, {
		code: "toggle_change_failed",
		context: {
			pressed
		},
		message: "Toggle onToggle callback failed.",
		module: "toggle"
	})(pressed) as ToggleResultAsync<void>
}

export { createToggleError, runToggleChange }
