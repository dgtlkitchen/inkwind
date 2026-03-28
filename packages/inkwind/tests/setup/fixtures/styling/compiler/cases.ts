import { createRecipe } from "../../../../../src/styling/recipes/index.ts"

export function createCompileCases() {
	return [
		{
			expectedBoxProps: {
				backgroundColor: "cyan",
				paddingLeft: 2
			},
			name: "compileStyle maps typed box style to Ink props",
			style: {
				background: "accent" as const,
				paddingX: "2" as const
			}
		},
		{
			expectedErrorCode: "compiler_unsupported_target" as const,
			name: "compileStyle rejects unsupported box size constraints",
			style: {
				maxHeight: 5,
				maxWidth: 10
			}
		}
	]
}

export function createCompilerDiagnosticCases() {
	return [
		{
			expectedDiagnostics: [],
			input: {
				style: {
					border: {
						color: "border" as const,
						style: "single" as const
					}
				},
				target: "box" as const
			},
			name: "typed style compilation does not emit stale diagnostics"
		},
		{
			expectedDiagnostics: [
				{
					code: "compiler_semantic_override" as const,
					field: "background" as const,
					severity: "warn" as const
				}
			],
			input: {
				semanticStyle: {
					background: "surfaceRaised" as const
				},
				style: {
					background: "accent" as const
				},
				target: "box" as const
			},
			name: "semantic style overrides emit compiler diagnostics"
		}
	]
}

export function createTextCompileCases() {
	return [
		{
			expectedTextProps: {
				bold: true,
				color: "cyan",
				wrap: "wrap"
			},
			name: "compileStyle maps typed text style to Ink props",
			style: {
				bold: true,
				color: "accent" as const,
				wrap: true
			}
		}
	]
}

export const badgeRecipe = createRecipe<{
	readonly tone: readonly [
		"accent",
		"neutral"
	]
}>({
	base: {
		border: {
			color: "border",
			style: "single"
		},
		paddingX: "1"
	},
	defaults: {
		tone: "neutral"
	},
	variants: {
		tone: {
			accent: {
				background: "accent"
			},
			neutral: {
				background: "surfaceRaised"
			}
		}
	}
})

export const emphasisRecipe = createRecipe<
	{
		readonly tone: readonly [
			"muted",
			"strong"
		]
	},
	"text"
>({
	base: {
		wrap: true
	},
	defaults: {
		tone: "muted"
	},
	variants: {
		tone: {
			muted: {
				color: "textMuted",
				dim: true
			},
			strong: {
				bold: true,
				color: "text"
			}
		}
	}
})

export function createCompileRecipeCases() {
	return [
		{
			expectedBoxProps: {
				backgroundColor: "cyan",
				borderStyle: "single",
				paddingLeft: 1
			},
			input: {
				recipe: badgeRecipe,
				selection: {
					tone: "accent" as const
				},
				target: "box" as const
			},
			name: "compileRecipe resolves recipe variants into box props"
		},
		{
			expectedErrorCode: "compiler_missing_recipe" as const,
			input: {
				recipe: badgeRecipe,
				selection: {
					tone: "missing" as "accent"
				},
				target: "box" as const
			},
			name: "compileRecipe returns compiler_missing_recipe for invalid variants"
		}
	]
}

export function createTextCompileRecipeCases() {
	return [
		{
			expectedTextProps: {
				bold: true,
				color: "white",
				wrap: "wrap"
			},
			input: {
				recipe: emphasisRecipe,
				selection: {
					tone: "strong" as const
				},
				target: "text" as const
			},
			name: "compileRecipe resolves text-target recipes into Ink text props"
		}
	]
}
