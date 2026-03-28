export function createThrowableWrapperCases() {
	return [
		{
			expected: "Boom",
			name: "fromThrowable wraps thrown values into AppError results"
		}
	]
}

export function createPromiseWrapperCases() {
	return [
		{
			expected: "Async boom",
			name: "fromPromise wraps rejected promises into AppError results"
		},
		{
			expected: "Async throwable boom",
			name: "fromAsyncThrowable wraps rejected async functions into AppError results"
		}
	]
}

export function createCombineAllErrorCases() {
	return [
		{
			expectedCodes: [
				"compiler_invalid_style",
				"runtime_missing_overlay"
			] as const,
			name: "combineWithAllErrors preserves every failure branch"
		}
	]
}
