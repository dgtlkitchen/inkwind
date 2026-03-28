import type { AppError } from "../types.ts"
import { stringifyValue } from "./utils.ts"

/**
 * Returns a concise one-line description for logs and diagnostics.
 */
export function describeError(error: AppError): string {
	const detail = `[${error.module}:${error.code}] ${error.message}`
	if (error.context === undefined) {
		return detail
	}

	return `${detail} ${stringifyValue(error.context)}`
}
