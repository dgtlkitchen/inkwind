import { serializeNumber } from "../values/normalize.ts"

type SerializeState = {
	nextId: number
	readonly refs: WeakMap<object, number>
}

function getReferenceId(state: SerializeState, value: object) {
	const existing = state.refs.get(value)
	if (existing !== undefined) {
		return {
			id: existing,
			seen: true
		}
	}

	const id = state.nextId
	state.nextId += 1
	state.refs.set(value, id)
	return {
		id,
		seen: false
	}
}

function serializeScalar(value: unknown): string | undefined {
	switch (typeof value) {
		case "boolean":
			return `boolean:${value}`
		case "bigint":
			return `bigint:${value.toString()}`
		case "function":
			return `function:${value.name || "anonymous"}`
		case "number":
			return serializeNumber(value)
		case "string":
			return `string:${JSON.stringify(value)}`
		case "symbol":
			return `symbol:${value.description ?? ""}`
		default:
			return
	}
}

function serializeArray(value: readonly unknown[], state: SerializeState): string {
	const reference = getReferenceId(state, value)
	if (reference.seen) {
		return `ref:${reference.id}`
	}

	const items = new Array<string>(value.length)
	for (let index = 0; index < value.length; index += 1) {
		items[index] = serializeValue(value[index], state)
	}

	return `[${items.join(",")}]`
}

function serializeObject(value: object, state: SerializeState): string {
	const reference = getReferenceId(state, value)
	if (reference.seen) {
		return `ref:${reference.id}`
	}

	const record = value as Record<string, unknown>
	const keys = Object.keys(record).sort((left, right) => left.localeCompare(right))
	const entries = keys.map((key) => `${JSON.stringify(key)}:${serializeValue(record[key], state)}`)

	return `{${entries.join(",")}}`
}

function serializeValue(value: unknown, state: SerializeState): string {
	if (value === null) {
		return "null"
	}

	if (value === undefined) {
		return "undefined"
	}

	if (Array.isArray(value)) {
		return serializeArray(value, state)
	}

	if (value instanceof Date) {
		return Number.isNaN(value.getTime()) ? "date:invalid" : `date:${value.toISOString()}`
	}

	const scalar = serializeScalar(value)
	if (scalar !== undefined) {
		return scalar
	}

	return value && typeof value === "object"
		? serializeObject(value, state)
		: `unknown:${String(value)}`
}

/**
 * Serializes arbitrary readonly input into a stable string for hot-path cache keys.
 */
export function serializeStableValue(value: unknown): string {
	return serializeValue(value, {
		nextId: 0,
		refs: new WeakMap<object, number>()
	})
}
