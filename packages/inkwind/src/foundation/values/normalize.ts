const KEY_SPACE = /\s+/g
const DISALLOWED = /[^a-z0-9_-]+/g
const REPEATED_DASH = /-+/g
const EDGE_DASH = /^-+|-+$/g
const RADIX_BASE_36 = 36

function serializeSegmentFallback(segment: string) {
	const codes = Array.from(segment, (value) => value.codePointAt(0)?.toString(RADIX_BASE_36) ?? "0")
	return codes.join("-") || "0"
}

/**
 * Normalizes one identifier segment into a stable lowercase token.
 */
export function normalizeSegment(segment: string | number): string {
	const raw = String(segment).trim().toLowerCase()
	const normalized = raw
		.replace(KEY_SPACE, "-")
		.replace(DISALLOWED, "-")
		.replace(REPEATED_DASH, "-")
		.replace(EDGE_DASH, "")

	return normalized || `segment-${serializeSegmentFallback(raw)}`
}

/**
 * Serializes special numeric values into stable cache-safe strings.
 */
export function serializeNumber(value: number): string {
	if (Number.isNaN(value)) {
		return "number:NaN"
	}

	if (!Number.isFinite(value)) {
		return value > 0 ? "number:Infinity" : "number:-Infinity"
	}

	if (Object.is(value, -0)) {
		return "number:-0"
	}

	return `number:${value}`
}
