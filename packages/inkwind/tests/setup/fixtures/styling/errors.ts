import type { StylingErrorCode } from "../../../../src/styling/types/index.ts"

export function createStylingErrorCases(): {
	readonly code: StylingErrorCode
	readonly context: Record<string, unknown>
	readonly message: string
	readonly name: string
}[] {
	return [
		{
			code: "styling_invalid_field_value",
			context: {
				field: "spacing",
				value: Number.POSITIVE_INFINITY
			},
			message: "Spacing values must be finite numbers.",
			name: "invalid field helpers keep styling-scoped payloads"
		},
		{
			code: "styling_unsupported_recipe_state",
			context: {
				key: "tone",
				value: "ghost"
			},
			message: 'Recipe variant "tone=ghost" is not defined.',
			name: "unsupported recipe helpers keep styling-scoped payloads"
		}
	]
}
