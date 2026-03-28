export function createAppErrorCases() {
	return [
		{
			input: {
				code: "runtime_missing_anchor",
				context: {
					anchor: "a"
				},
				message: "Missing anchor",
				module: "runtime"
			},
			name: "createAppError carries code and module"
		}
	]
}

export function createRetryableDefaultCases() {
	return [
		{
			expected: false,
			input: {
				code: "runtime_missing_anchor",
				message: "Missing anchor",
				module: "runtime"
			},
			name: "createAppError defaults retryable to false"
		}
	]
}

export function createCauseCarryCases() {
	return [
		{
			cause: new Error("boom"),
			input: {
				code: "runtime_missing_anchor",
				message: "Missing anchor",
				module: "runtime"
			},
			name: "createAppError preserves the original cause"
		}
	]
}
