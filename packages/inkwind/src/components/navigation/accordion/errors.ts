import { okAsync } from "neverthrow"
import { fromMaybeAsyncThrowable } from "../../../errors/adapters.ts"
import { createAppError } from "../../../errors/create.ts"
import type { AccordionError, AccordionProps, AccordionResultAsync } from "./types.ts"

function createAccordionError(
	code: AccordionError["code"],
	message: string,
	context?: AccordionError["context"]
): AccordionError {
	return createAppError({
		code,
		context,
		message,
		module: "accordion"
	}) as AccordionError
}

function runAccordionExpandedChange(
	onExpandedChange: AccordionProps["onExpandedChange"],
	expandedIds: readonly string[]
): AccordionResultAsync<void> {
	if (!onExpandedChange) {
		return okAsync(undefined) as AccordionResultAsync<void>
	}

	return fromMaybeAsyncThrowable(onExpandedChange, {
		code: "accordion_change_failed",
		context: {
			expandedIds
		},
		message: "Accordion onExpandedChange callback failed.",
		module: "accordion"
	})(expandedIds) as AccordionResultAsync<void>
}

export { createAccordionError, runAccordionExpandedChange }
