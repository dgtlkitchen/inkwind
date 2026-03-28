import { describeError } from "./format/describe.ts"
import { isAppErrorLike, isRecord, stringifyValue } from "./format/utils.ts"

export { describeError } from "./format/describe.ts"
export { serializeError } from "./format/serialize.ts"

/**
 * Formats `unknown` inputs while preserving typed `AppError` detail when present.
 */
export function formatError(error: unknown): string {
	if (isAppErrorLike(error)) {
		return describeError(error)
	}

	if (error instanceof Error) {
		return `${error.name}: ${error.message}`
	}

	if (typeof error === "string") {
		return error
	}

	if (Array.isArray(error) || isRecord(error)) {
		return stringifyValue(error)
	}

	return String(error)
}
