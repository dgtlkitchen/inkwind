import { okAsync } from "neverthrow"
import { fromMaybeAsyncThrowable } from "../../../errors/adapters.ts"
import { createAppError } from "../../../errors/create.ts"
import type { CommandError, CommandItem, CommandProps, CommandResultAsync } from "./types.ts"

/**
 * Creates a command-scoped error payload.
 */
function createCommandError(
	code: CommandError["code"],
	message: string,
	context?: CommandError["context"]
): CommandError {
	return createAppError({
		code,
		context,
		message,
		module: "command"
	}) as CommandError
}

function fromCommandThrowable<Args extends readonly unknown[], Value>(
	fn: (...args: Args) => Value | PromiseLike<Value>,
	code: CommandError["code"],
	message: string,
	context?: CommandError["context"]
): (...args: Args) => CommandResultAsync<Awaited<Value>> {
	return fromMaybeAsyncThrowable(fn, {
		code,
		context,
		message,
		module: "command"
	}) as (...args: Args) => CommandResultAsync<Awaited<Value>>
}

function runCommandQueryChange(
	onQueryChange: CommandProps["onQueryChange"],
	query: string
): CommandResultAsync<void> {
	if (!onQueryChange) {
		return okAsync(undefined) as CommandResultAsync<void>
	}

	return fromCommandThrowable(
		onQueryChange,
		"command_query_change_failed",
		"Command onQueryChange callback failed.",
		{
			query
		}
	)(query)
}

function runCommandSelect(
	onSelect: CommandProps["onSelect"],
	item: CommandItem | undefined
): CommandResultAsync<void> {
	if (!(onSelect && item)) {
		return okAsync(undefined) as CommandResultAsync<void>
	}

	return fromCommandThrowable(
		onSelect,
		"command_select_failed",
		"Command onSelect callback failed.",
		{
			itemId: item.id
		}
	)(item)
}

export { createCommandError, runCommandQueryChange, runCommandSelect }
