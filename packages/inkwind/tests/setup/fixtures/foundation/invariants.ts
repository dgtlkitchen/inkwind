export function createInvariantCases() {
	return [
		{
			condition: true,
			message: "should not throw",
			name: "invariant allows truthy conditions",
			throws: false
		},
		{
			condition: false,
			message: "missing runtime",
			name: "invariant throws on falsy conditions",
			throws: true
		}
	]
}

export function createAssertNeverCases() {
	return [
		{
			message: "Unexpected variant",
			name: "assertNever throws with the provided label",
			value: "ghost"
		}
	]
}

export function createDefinedCases() {
	return [
		{
			expected: "value",
			message: "expected value",
			name: "defined narrows non-null values",
			throws: false,
			value: "value"
		},
		{
			message: "expected value",
			name: "defined throws on nullish values",
			throws: true,
			value: undefined
		}
	]
}

export function createRecordCases() {
	return [
		{
			expected: true,
			name: "isRecord accepts plain objects",
			value: {
				ready: true
			}
		},
		{
			expected: false,
			name: "isRecord rejects arrays",
			value: [
				"nope"
			]
		}
	]
}
