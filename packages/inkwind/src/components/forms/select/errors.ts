import { okAsync } from "neverthrow"
import { fromMaybeAsyncThrowable } from "../../../errors/adapters.ts"
import { createAppError } from "../../../errors/create.ts"
import type { SelectError, SelectProps, SelectResultAsync } from "./types.ts"

function createSelectError(
	code: SelectError["code"],
	message: string,
	context?: SelectError["context"]
): SelectError {
	return createAppError({
		code,
		context,
		message,
		module: "select"
	}) as SelectError
}

function runSelectChange(
	onChange: SelectProps["onChange"],
	id: string | undefined
): SelectResultAsync<void> {
	if (!(onChange && id)) {
		return okAsync(undefined) as SelectResultAsync<void>
	}

	return fromMaybeAsyncThrowable(onChange, {
		code: "select_change_failed",
		context: {
			id
		},
		message: "Select onChange callback failed.",
		module: "select"
	})(id) as SelectResultAsync<void>
}

export { createSelectError, runSelectChange }
