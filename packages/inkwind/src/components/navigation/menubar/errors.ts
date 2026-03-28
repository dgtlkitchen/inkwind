import { okAsync } from "neverthrow"
import { fromMaybeAsyncThrowable } from "../../../errors/adapters.ts"
import { createAppError } from "../../../errors/create.ts"
import type { MenubarError, MenubarProps, MenubarResultAsync } from "./types.ts"

function createMenubarError(
	code: MenubarError["code"],
	message: string,
	context?: MenubarError["context"]
): MenubarError {
	return createAppError({
		code,
		context,
		message,
		module: "menubar"
	}) as MenubarError
}

function runMenubarSelect(
	onSelect: MenubarProps["onSelect"],
	id: string
): MenubarResultAsync<void> {
	if (!onSelect) {
		return okAsync(undefined) as MenubarResultAsync<void>
	}

	return fromMaybeAsyncThrowable(onSelect, {
		code: "menubar_select_failed",
		context: {
			id
		},
		message: "Menubar onSelect callback failed.",
		module: "menubar"
	})(id) as MenubarResultAsync<void>
}

export { createMenubarError, runMenubarSelect }
