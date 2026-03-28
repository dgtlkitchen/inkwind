import type { CompileDiagnostic } from "./types.ts"

type StyleLayer<Style extends object> = {
	readonly label: "recipe" | "semantic" | "style"
	readonly style?: Style
}

function hasField(style: object | undefined, field: string) {
	return style ? Object.hasOwn(style, field) : false
}

function createSemanticDiagnostics<Style extends object>(
	semanticStyle: Style | undefined,
	style: Style | undefined,
	recipeStyle: Style | undefined
) {
	if (!semanticStyle) {
		return [] satisfies readonly CompileDiagnostic[]
	}

	const diagnostics: CompileDiagnostic[] = []
	for (const field of Object.keys(semanticStyle)) {
		if (hasField(style, field) || hasField(recipeStyle, field)) {
			diagnostics.push({
				code: "compiler_semantic_override",
				field,
				message: `Semantic style overrides the "${field}" field.`,
				severity: "warn"
			})
		}
	}

	return diagnostics
}

/**
 * Applies compiler precedence across recipe, consumer style, and semantic style.
 */
export function mergeCompileLayers<Style extends object>(layers: readonly StyleLayer<Style>[]) {
	const merged = {} as Style
	for (const layer of layers) {
		if (layer.style) {
			Object.assign(merged, layer.style)
		}
	}
	const style = layers.find((layer) => layer.label === "style")?.style
	const recipeStyle = layers.find((layer) => layer.label === "recipe")?.style
	const semanticStyle = layers.find((layer) => layer.label === "semantic")?.style

	return {
		diagnostics: createSemanticDiagnostics(semanticStyle, style, recipeStyle),
		style: merged
	}
}
