import type { RecordValue } from "../types.ts"

/**
 * Lightweight record check used by error coercion and stable serialization.
 */
export function isRecord(value: unknown): value is RecordValue {
	return typeof value === "object" && value !== null && !Array.isArray(value)
}
