import { okAsync } from "neverthrow"
import { fromMaybeAsyncThrowable } from "../../../errors/adapters.ts"
import { createAppError } from "../../../errors/create.ts"
import type { SidebarError, SidebarProps, SidebarResultAsync } from "./types.ts"

function createSidebarError(
	code: SidebarError["code"],
	message: string,
	context?: SidebarError["context"]
): SidebarError {
	return createAppError({
		code,
		context,
		message,
		module: "sidebar"
	}) as SidebarError
}

function runSidebarChange(
	onChange: SidebarProps["onChange"],
	id: string | undefined
): SidebarResultAsync<void> {
	if (!(onChange && id)) {
		return okAsync(undefined) as SidebarResultAsync<void>
	}

	return fromMaybeAsyncThrowable(onChange, {
		code: "sidebar_change_failed",
		context: {
			id
		},
		message: "Sidebar onChange callback failed.",
		module: "sidebar"
	})(id) as SidebarResultAsync<void>
}

export { createSidebarError, runSidebarChange }
