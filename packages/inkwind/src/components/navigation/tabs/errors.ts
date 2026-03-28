import { okAsync } from "neverthrow"
import { fromMaybeAsyncThrowable } from "../../../errors/adapters.ts"
import { createAppError } from "../../../errors/create.ts"
import type { TabsError, TabsProps, TabsResultAsync } from "./types.ts"

/**
 * Creates a tabs-scoped error payload.
 */
function createTabsError(
	code: TabsError["code"],
	message: string,
	context?: TabsError["context"]
): TabsError {
	return createAppError({
		code,
		context,
		message,
		module: "tabs"
	}) as TabsError
}

function fromTabsThrowable<Args extends readonly unknown[], Value>(
	fn: (...args: Args) => Value | PromiseLike<Value>,
	code: TabsError["code"],
	message: string,
	context?: TabsError["context"]
): (...args: Args) => TabsResultAsync<Awaited<Value>> {
	return fromMaybeAsyncThrowable(fn, {
		code,
		context,
		message,
		module: "tabs"
	}) as (...args: Args) => TabsResultAsync<Awaited<Value>>
}

function runTabsChange(
	onChange: TabsProps["onChange"],
	id: string | undefined
): TabsResultAsync<void> {
	if (!(onChange && id)) {
		return okAsync(undefined) as TabsResultAsync<void>
	}

	return fromTabsThrowable(onChange, "tabs_change_failed", "Tabs onChange callback failed.", {
		id
	})(id)
}

export { createTabsError, runTabsChange }
