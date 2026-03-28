export function createNormalizationValueCases() {
	return [
		{
			expected: "dialog-title",
			kind: "segment" as const,
			name: "normalizeSegment trims and lowercases stable id parts",
			value: " Dialog:Title "
		},
		{
			expected: "number:-0",
			kind: "number" as const,
			name: "serializeNumber preserves negative zero",
			value: -0
		},
		{
			expected: "number:Infinity",
			kind: "number" as const,
			name: "serializeNumber preserves positive infinity",
			value: Number.POSITIVE_INFINITY
		}
	]
}
