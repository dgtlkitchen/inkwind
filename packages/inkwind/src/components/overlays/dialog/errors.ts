import { okAsync } from "neverthrow"
import { fromMaybeAsyncThrowable } from "../../../errors/adapters.ts"
import { createAppError } from "../../../errors/create.ts"
import type { DialogError, DialogProps, DialogResultAsync } from "./types.ts"

/**
 * Creates a dialog-scoped error payload.
 */
function createDialogError(
	code: DialogError["code"],
	message: string,
	context?: DialogError["context"]
): DialogError {
	return createAppError({
		code,
		context,
		message,
		module: "dialog"
	}) as DialogError
}

function fromDialogThrowable<Args extends readonly unknown[], Value>(
	fn: (...args: Args) => Value | PromiseLike<Value>,
	code: DialogError["code"],
	message: string,
	context?: DialogError["context"]
): (...args: Args) => DialogResultAsync<Awaited<Value>> {
	return fromMaybeAsyncThrowable(fn, {
		code,
		context,
		message,
		module: "dialog"
	}) as (...args: Args) => DialogResultAsync<Awaited<Value>>
}

function runDialogOpenChange(
	onOpenChange: DialogProps["onOpenChange"],
	open: boolean
): DialogResultAsync<void> {
	if (!onOpenChange) {
		return okAsync(undefined) as DialogResultAsync<void>
	}

	return fromDialogThrowable(
		onOpenChange,
		"dialog_open_change_failed",
		"Dialog onOpenChange callback failed.",
		{
			open
		}
	)(open)
}

export { createDialogError, runDialogOpenChange }
