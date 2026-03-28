import { okAsync } from "neverthrow"
import { fromMaybeAsyncThrowable } from "../../../errors/adapters.ts"
import { createAppError } from "../../../errors/create.ts"
import type { TreeError, TreeProps, TreeResultAsync } from "./types.ts"

function createTreeError(
	code: TreeError["code"],
	message: string,
	context?: TreeError["context"]
): TreeError {
	return createAppError({
		code,
		context,
		message,
		module: "tree"
	}) as TreeError
}

function runTreeExpandedChange(
	onExpandedChange: TreeProps["onExpandedChange"],
	expandedIds: readonly string[],
	id: string
): TreeResultAsync<void> {
	if (!onExpandedChange) {
		return okAsync(undefined) as TreeResultAsync<void>
	}

	return fromMaybeAsyncThrowable(onExpandedChange, {
		code: "tree_expand_failed",
		context: {
			id,
			phase: "expand"
		},
		message: "Tree onExpandedChange callback failed.",
		module: "tree"
	})(expandedIds) as TreeResultAsync<void>
}

function runTreeSelect(onSelect: TreeProps["onSelect"], id: string): TreeResultAsync<void> {
	if (!onSelect) {
		return okAsync(undefined) as TreeResultAsync<void>
	}

	return fromMaybeAsyncThrowable(onSelect, {
		code: "tree_select_failed",
		context: {
			id,
			phase: "select"
		},
		message: "Tree onSelect callback failed.",
		module: "tree"
	})(id) as TreeResultAsync<void>
}

export { createTreeError, runTreeExpandedChange, runTreeSelect }
