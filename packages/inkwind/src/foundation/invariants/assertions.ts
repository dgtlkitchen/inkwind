/**
 * Throws when an invariant required by the package internals is violated.
 */
export function invariant(condition: unknown, message: string): asserts condition {
	if (!condition) {
		throw new Error(message)
	}
}

/**
 * Narrows `undefined` and `null` out of the given value.
 */
export function defined<Value>(value: Value, message: string): NonNullable<Value> {
	invariant(value !== undefined && value !== null, message)
	return value as NonNullable<Value>
}

/**
 * Exhaustiveness guard for discriminated unions.
 */
export function assertNever(value: never, message: string): never {
	throw new Error(`${message}: ${String(value)}`)
}
