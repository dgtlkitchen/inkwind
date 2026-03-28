import { okAsync } from "neverthrow"
import { fromMaybeAsyncThrowable } from "../../../errors/adapters.ts"
import { createAppError } from "../../../errors/create.ts"
import type { DropdownMenuError, DropdownMenuProps, DropdownMenuResultAsync } from "./types.ts"

function createDropdownMenuError(
	code: DropdownMenuError["code"],
	message: string,
	context?: DropdownMenuError["context"]
): DropdownMenuError {
	return createAppError({
		code,
		context,
		message,
		module: "dropdown-menu"
	}) as DropdownMenuError
}

function runDropdownMenuOpenChange(
	onOpenChange: DropdownMenuProps["onOpenChange"],
	open: boolean
): DropdownMenuResultAsync<void> {
	if (!onOpenChange) {
		return okAsync(undefined) as DropdownMenuResultAsync<void>
	}

	return fromMaybeAsyncThrowable(onOpenChange, {
		code: "dropdown_menu_open_failed",
		context: {
			phase: "open"
		},
		message: "DropdownMenu onOpenChange callback failed.",
		module: "dropdown-menu"
	})(open) as DropdownMenuResultAsync<void>
}

function runDropdownMenuSelect(
	onSelect: DropdownMenuProps["onSelect"],
	id: string
): DropdownMenuResultAsync<void> {
	if (!onSelect) {
		return okAsync(undefined) as DropdownMenuResultAsync<void>
	}

	return fromMaybeAsyncThrowable(onSelect, {
		code: "dropdown_menu_select_failed",
		context: {
			id,
			phase: "select"
		},
		message: "DropdownMenu onSelect callback failed.",
		module: "dropdown-menu"
	})(id) as DropdownMenuResultAsync<void>
}

export { createDropdownMenuError, runDropdownMenuOpenChange, runDropdownMenuSelect }
