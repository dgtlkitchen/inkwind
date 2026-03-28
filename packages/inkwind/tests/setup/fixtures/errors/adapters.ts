import type { AppError } from "../../../../src/errors/types.ts"

export function createUnknownErrorCases() {
	return [
		{
			expected: {
				code: "compiler_invalid_style",
				message: "Foreign failure",
				module: "runtime",
				retryable: true
			},
			name: "fromUnknownError preserves plain object metadata",
			value: {
				code: "compiler_invalid_style",
				message: "Foreign failure",
				module: "runtime",
				retryable: true
			}
		}
	]
}

export function createCompatibleAppErrorCases() {
	return [
		{
			name: "fromUnknownError returns existing AppError values untouched",
			value: Object.assign(new Error("Known"), {
				code: "runtime_missing_anchor",
				module: "runtime",
				retryable: false
			}) as AppError
		}
	]
}

export function createWrappedForeignAppErrorCases() {
	return [
		{
			createValue: () => {
				const value = new Error("Boom") as Error & {
					code: string
					module: string
				}
				value.code = "compiler_invalid_style"
				value.module = "compiler"
				return value
			},
			expected: {
				code: "compiler_invalid_style",
				message: "Boom",
				retryable: false
			},
			expectsOriginalCause: true,
			name: "fromUnknownError normalizes foreign errors that are missing retryable"
		}
	]
}
