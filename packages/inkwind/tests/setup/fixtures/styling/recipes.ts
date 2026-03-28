import type { ThemeRole } from "../../../../src/tokens/types.ts"

export function createRecipeDefaultCases() {
	return [
		{
			expectedBackground: "surfaceRaised" as ThemeRole,
			name: "resolveRecipe applies default variants when selections are omitted",
			selection: {
				intent: undefined
			}
		}
	]
}

export function createVariantMergeCases() {
	return [
		{
			expected: {
				background: "accent" as ThemeRole,
				paddingX: "1"
			},
			name: "resolveRecipe merges base styles with explicit variants",
			selection: {
				intent: "primary" as const
			}
		}
	]
}

export function createCompoundVariantCases() {
	return [
		{
			expected: {
				background: "canvas" as ThemeRole,
				borderColor: "focus" as ThemeRole
			},
			name: "resolveRecipe applies compound variants for empty-string selections",
			selection: {
				tone: "" as const
			}
		}
	]
}
