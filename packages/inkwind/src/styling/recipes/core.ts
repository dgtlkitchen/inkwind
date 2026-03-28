import { ok } from "neverthrow"
import { errUnsupportedRecipeState } from "../errors.ts"
import type {
	RecipeConfig,
	RecipeDefinition,
	RecipeSelection,
	RecipeTarget,
	StyleInput,
	StylingResult
} from "../types/index.ts"
import type { VariantSchema } from "../variants/schema.ts"

function resolveSelection<Target extends RecipeTarget, Variants extends VariantSchema>(
	recipe: RecipeDefinition<Target, Variants>,
	selection?: RecipeSelection<Variants>
) {
	const resolvedSelection = {
		...(recipe.defaults ?? {})
	} as Record<string, string | undefined>

	for (const key of recipe.variantKeys) {
		const value = selection?.[key]
		if (value !== undefined) {
			resolvedSelection[String(key)] = value
		}
	}

	return resolvedSelection
}

export function mergeRecipeStyle<Target extends RecipeTarget>(
	base: StyleInput<Target> | undefined,
	next: StyleInput<Target> | undefined
): StyleInput<Target> {
	return {
		...base,
		...next
	} as StyleInput<Target>
}

/**
 * Creates a typed recipe descriptor with stable variant keys.
 */
export function createRecipe<Variants extends VariantSchema, Target extends RecipeTarget = "box">(
	config: RecipeConfig<Target, Variants>
): RecipeDefinition<Target, Variants> {
	return {
		...config,
		variantKeys: Object.keys(config.variants) as (keyof Variants)[]
	}
}

/**
 * Resolves a recipe selection into one merged typed style object.
 */
export function resolveRecipe<Target extends RecipeTarget, Variants extends VariantSchema>(
	recipe: RecipeDefinition<Target, Variants>,
	selection?: RecipeSelection<Variants>
): StylingResult<StyleInput<Target>> {
	let style = recipe.base
	const resolvedSelection = resolveSelection(recipe, selection)

	for (const key of recipe.variantKeys) {
		const variantValue = resolvedSelection[String(key)]
		if (variantValue === undefined) {
			continue
		}

		const variantStyle = recipe.variants[key][variantValue as Variants[typeof key][number]]
		if (!variantStyle) {
			return errUnsupportedRecipeState(String(key), String(variantValue))
		}

		style = mergeRecipeStyle(style, variantStyle)
	}

	for (const compound of recipe.compound ?? []) {
		const matches = Object.entries(compound.when).every(
			([key, value]) => resolvedSelection[key] === value
		)
		if (matches) {
			style = mergeRecipeStyle(style, compound.style)
		}
	}

	return ok((style ?? {}) as StyleInput<Target>)
}
