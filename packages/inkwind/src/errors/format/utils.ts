import { isRecord as isPlainRecord } from "../../foundation/invariants.ts"
import type { AppError } from "../types.ts"

function isAppErrorLike(value: unknown): value is AppError {
	return (
		value instanceof Error &&
		typeof (value as Partial<AppError>).code === "string" &&
		typeof (value as Partial<AppError>).module === "string"
	)
}

function serializePrimitive(value: unknown) {
	if (
		value === null ||
		typeof value === "boolean" ||
		typeof value === "number" ||
		typeof value === "string"
	) {
		return value
	}

	if (typeof value === "bigint" || typeof value === "symbol") {
		return String(value)
	}

	if (typeof value === "function") {
		return "[Function]"
	}

	if (value instanceof Date) {
		return Number.isNaN(value.getTime()) ? "Invalid Date" : value.toISOString()
	}

	if (value instanceof Error) {
		return {
			message: value.message,
			name: value.name
		}
	}
}

function withCircularGuard<Value extends object>(
	value: Value,
	seen: WeakSet<object>,
	serialize: () => unknown
) {
	if (seen.has(value)) {
		return "[Circular]"
	}

	seen.add(value)
	const nextValue = serialize()
	seen.delete(value)
	return nextValue
}

function serializeRecord(value: Record<string, unknown>, seen: WeakSet<object>) {
	return withCircularGuard(value, seen, () =>
		Object.fromEntries(
			Object.entries(value).flatMap(([key, entry]) => {
				const serialized = serializeValue(entry, seen)
				return serialized === undefined
					? []
					: [
							[
								key,
								serialized
							]
						]
			})
		)
	)
}

function serializeValue(value: unknown, seen = new WeakSet<object>()): unknown {
	if (value === undefined) {
		return
	}

	const primitive = serializePrimitive(value)
	if (primitive !== undefined) {
		return primitive
	}

	if (Array.isArray(value)) {
		return withCircularGuard(value, seen, () => value.map((entry) => serializeValue(entry, seen)))
	}

	if (isPlainRecord(value)) {
		return serializeRecord(value, seen)
	}

	return String(value)
}

function stringifyValue(value: unknown): string {
	const serialized = serializeValue(value)
	return typeof serialized === "string" ? serialized : JSON.stringify(serialized)
}

export { isRecord } from "../../foundation/invariants.ts"
export { isAppErrorLike, serializeValue, stringifyValue }
