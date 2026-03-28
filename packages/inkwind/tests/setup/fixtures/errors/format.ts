import { createAppError } from "../../../../src/errors/create.ts"

export function createFormatBoundaryCases() {
	return [
		{
			createValue: () => {
				const value: Record<string, unknown> = {}
				value.self = value
				return value
			},
			expected: '{"self":"[Circular]"}',
			name: "formatError tolerates circular records"
		},
		{
			createValue: () => {
				const value: unknown[] = [
					{
						label: "ready"
					}
				]
				value.push(value)
				return value
			},
			expected: '[{"label":"ready"},"[Circular]"]',
			name: "formatError serializes top-level arrays safely"
		},
		{
			createValue: () =>
				Object.assign(new Error("Boom"), {
					code: {
						value: 500
					},
					module: 500
				}),
			expected: "Error: Boom",
			name: "formatError falls back for malformed AppError-like values"
		}
	]
}

export function createFormatDetailCases() {
	return [
		{
			error: createAppError({
				code: "runtime_missing_anchor",
				context: {
					anchorId: "dialog-title"
				},
				message: "Missing anchor",
				module: "runtime"
			}),
			expected: '[runtime:runtime_missing_anchor] Missing anchor {"anchorId":"dialog-title"}',
			name: "describeError emits concise module, code, and context detail"
		}
	]
}

export function createFormatObjectCases() {
	return [
		{
			error: createAppError({
				code: "runtime_missing_anchor",
				context: {
					when: new Date("invalid")
				},
				message: "Missing anchor",
				module: "runtime"
			}),
			expected: {
				code: "runtime_missing_anchor",
				context: {
					when: "Invalid Date"
				},
				module: "runtime"
			},
			name: "serializeError returns JSON-safe snapshots"
		},
		{
			error: createAppError({
				code: "runtime_missing_anchor",
				message: "Missing anchor",
				module: "runtime"
			}),
			expected: {
				code: "runtime_missing_anchor",
				message: "Missing anchor",
				module: "runtime",
				retryable: false
			},
			name: "serializeError omits undefined optional fields",
			omittedKeys: [
				"cause",
				"context"
			]
		}
	]
}
