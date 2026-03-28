import { isRecord } from "../../foundation/invariants.ts"

export function quantizeAnimationValue(value: unknown): unknown {
	if (typeof value === "number") {
		return Number.isFinite(value) ? Math.round(value) : undefined
	}

	if (Array.isArray(value)) {
		return value.map(quantizeAnimationValue)
	}

	if (!isRecord(value)) {
		return value
	}

	const entries = Object.entries(value)
		.map(
			([key, entry]) =>
				[
					key,
					quantizeAnimationValue(entry)
				] as const
		)
		.filter(([, entry]) => entry !== undefined)

	return entries.length > 0 ? Object.fromEntries(entries) : undefined
}

export function areAnimatedValuesEqual(left: unknown, right: unknown): boolean {
	if (Object.is(left, right)) {
		return true
	}

	if (Array.isArray(left) && Array.isArray(right)) {
		return (
			left.length === right.length &&
			left.every((entry, index) => areAnimatedValuesEqual(entry, right[index]))
		)
	}

	if (!(isRecord(left) && isRecord(right))) {
		return false
	}

	const leftKeys = Object.keys(left)
	const rightKeys = Object.keys(right)
	if (leftKeys.length !== rightKeys.length) {
		return false
	}

	return leftKeys.every((key) => areAnimatedValuesEqual(left[key], right[key]))
}
