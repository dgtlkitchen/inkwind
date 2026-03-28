import { okAsync } from "neverthrow"
import { fromMaybeAsyncThrowable } from "../../../errors/adapters.ts"
import { createAppError } from "../../../errors/create.ts"
import type { ComboboxError, ComboboxProps, ComboboxResultAsync } from "./types.ts"

function createComboboxError(
	code: ComboboxError["code"],
	message: string,
	context?: ComboboxError["context"]
): ComboboxError {
	return createAppError({
		code,
		context,
		message,
		module: "combobox"
	}) as ComboboxError
}

function runComboboxChange(
	onChange: ComboboxProps["onChange"],
	id: string
): ComboboxResultAsync<void> {
	if (!onChange) {
		return okAsync(undefined) as ComboboxResultAsync<void>
	}

	return fromMaybeAsyncThrowable(onChange, {
		code: "combobox_change_failed",
		context: {
			id
		},
		message: "Combobox onChange callback failed.",
		module: "combobox"
	})(id) as ComboboxResultAsync<void>
}

export { createComboboxError, runComboboxChange }
