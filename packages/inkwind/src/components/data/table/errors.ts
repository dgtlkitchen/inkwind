import { okAsync } from "neverthrow"
import { fromMaybeAsyncThrowable } from "../../../errors/adapters.ts"
import { createAppError } from "../../../errors/create.ts"
import type { TableError, TableProps, TableResultAsync, TableRow } from "./types.ts"

/**
 * Creates a table-scoped error payload.
 */
function createTableError(
	code: TableError["code"],
	message: string,
	context?: TableError["context"]
): TableError {
	return createAppError({
		code,
		context,
		message,
		module: "table"
	}) as TableError
}

function fromTableThrowable<Args extends readonly unknown[], Value>(
	fn: (...args: Args) => Value | PromiseLike<Value>,
	code: TableError["code"],
	message: string,
	context?: TableError["context"]
): (...args: Args) => TableResultAsync<Awaited<Value>> {
	return fromMaybeAsyncThrowable(fn, {
		code,
		context,
		message,
		module: "table"
	}) as (...args: Args) => TableResultAsync<Awaited<Value>>
}

function runTableSelect(
	onSelect: TableProps["onSelect"],
	row: TableRow | undefined
): TableResultAsync<void> {
	if (!(onSelect && row)) {
		return okAsync(undefined) as TableResultAsync<void>
	}

	return fromTableThrowable(onSelect, "table_select_failed", "Table onSelect callback failed.", {
		rowId: row.id
	})(row)
}

export { createTableError, runTableSelect }
