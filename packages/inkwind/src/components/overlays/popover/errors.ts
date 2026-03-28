import { okAsync } from "neverthrow"
import { fromMaybeAsyncThrowable } from "../../../errors/adapters.ts"
import { createAppError } from "../../../errors/create.ts"
import type { PopoverError, PopoverProps, PopoverResultAsync } from "./types.ts"

/**
 * Creates a popover-scoped error payload.
 */
function createPopoverError(
	code: PopoverError["code"],
	message: string,
	context?: PopoverError["context"]
): PopoverError {
	return createAppError({
		code,
		context,
		message,
		module: "popover"
	}) as PopoverError
}

function fromPopoverThrowable<Args extends readonly unknown[], Value>(
	fn: (...args: Args) => Value | PromiseLike<Value>,
	code: PopoverError["code"],
	message: string,
	context?: PopoverError["context"]
): (...args: Args) => PopoverResultAsync<Awaited<Value>> {
	return fromMaybeAsyncThrowable(fn, {
		code,
		context,
		message,
		module: "popover"
	}) as (...args: Args) => PopoverResultAsync<Awaited<Value>>
}

function runPopoverOpenChange(
	onOpenChange: PopoverProps["onOpenChange"],
	open: boolean
): PopoverResultAsync<void> {
	if (!onOpenChange) {
		return okAsync(undefined) as PopoverResultAsync<void>
	}

	return fromPopoverThrowable(
		onOpenChange,
		"popover_open_change_failed",
		"Popover onOpenChange callback failed.",
		{
			open
		}
	)(open)
}

export { createPopoverError, runPopoverOpenChange }
