import { okAsync } from "neverthrow"
import { fromMaybeAsyncThrowable } from "../../../errors/adapters.ts"
import { createAppError } from "../../../errors/create.ts"
import type { SwitchError, SwitchProps, SwitchResultAsync } from "./types.ts"

/**
 * Creates a switch-scoped error payload.
 */
function createSwitchError(
	code: SwitchError["code"],
	message: string,
	context?: SwitchError["context"]
): SwitchError {
	return createAppError({
		code,
		context,
		message,
		module: "switch"
	}) as SwitchError
}

function fromSwitchThrowable<Args extends readonly unknown[], Value>(
	fn: (...args: Args) => Value | PromiseLike<Value>,
	code: SwitchError["code"],
	message: string,
	context?: SwitchError["context"]
): (...args: Args) => SwitchResultAsync<Awaited<Value>> {
	return fromMaybeAsyncThrowable(fn, {
		code,
		context,
		message,
		module: "switch"
	}) as (...args: Args) => SwitchResultAsync<Awaited<Value>>
}

function runSwitchToggle(
	onToggle: SwitchProps["onToggle"],
	checked: boolean
): SwitchResultAsync<void> {
	if (!onToggle) {
		return okAsync(undefined) as SwitchResultAsync<void>
	}

	return fromSwitchThrowable(onToggle, "switch_toggle_failed", "Switch onToggle callback failed.", {
		checked
	})(checked)
}

export { createSwitchError, runSwitchToggle }
