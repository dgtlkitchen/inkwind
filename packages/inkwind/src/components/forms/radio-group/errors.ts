import { okAsync } from "neverthrow"
import { fromMaybeAsyncThrowable } from "../../../errors/adapters.ts"
import { createAppError } from "../../../errors/create.ts"
import type { RadioGroupError, RadioGroupProps, RadioGroupResultAsync } from "./types.ts"

function createRadioGroupError(
	code: RadioGroupError["code"],
	message: string,
	context?: RadioGroupError["context"]
): RadioGroupError {
	return createAppError({
		code,
		context,
		message,
		module: "radio-group"
	}) as RadioGroupError
}

function runRadioGroupChange(
	onChange: RadioGroupProps["onChange"],
	id: string | undefined
): RadioGroupResultAsync<void> {
	if (!(onChange && id)) {
		return okAsync(undefined) as RadioGroupResultAsync<void>
	}

	return fromMaybeAsyncThrowable(onChange, {
		code: "radio_group_change_failed",
		context: {
			id
		},
		message: "RadioGroup onChange callback failed.",
		module: "radio-group"
	})(id) as RadioGroupResultAsync<void>
}

export { createRadioGroupError, runRadioGroupChange }
