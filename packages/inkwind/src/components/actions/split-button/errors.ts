import { okAsync } from "neverthrow"
import { fromMaybeAsyncThrowable } from "../../../errors/adapters.ts"
import { createAppError } from "../../../errors/create.ts"
import type { SplitButtonError, SplitButtonProps, SplitButtonResultAsync } from "./types.ts"

function createSplitButtonError(
	code: SplitButtonError["code"],
	message: string,
	context?: SplitButtonError["context"]
): SplitButtonError {
	return createAppError({
		code,
		context,
		message,
		module: "split-button"
	}) as SplitButtonError
}

function runSplitButtonChange(
	onChange: SplitButtonProps["onChange"],
	id: string | undefined
): SplitButtonResultAsync<void> {
	if (!(onChange && id)) {
		return okAsync(undefined) as SplitButtonResultAsync<void>
	}

	return fromMaybeAsyncThrowable(onChange, {
		code: "split_button_change_failed",
		context: {
			id,
			phase: "change"
		},
		message: "SplitButton onChange callback failed.",
		module: "split-button"
	})(id) as SplitButtonResultAsync<void>
}

function runSplitButtonAction(
	onAction: SplitButtonProps["onAction"],
	id: string
): SplitButtonResultAsync<void> {
	if (!onAction) {
		return okAsync(undefined) as SplitButtonResultAsync<void>
	}

	return fromMaybeAsyncThrowable(onAction, {
		code: "split_button_action_failed",
		context: {
			id,
			phase: "press"
		},
		message: "SplitButton onAction callback failed.",
		module: "split-button"
	})(id) as SplitButtonResultAsync<void>
}

export { createSplitButtonError, runSplitButtonAction, runSplitButtonChange }
