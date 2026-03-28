import { useDeferredValue } from "react"
import type {
	RecipeDefinition,
	RecipeSelection,
	RecipeTarget,
	StyleInput,
	StylingError
} from "../types/index.ts"
import type { VariantSchema } from "../variants/schema.ts"
import { mergeRecipeStyle, resolveRecipe } from "./core.ts"

export type ResolvedRecipeStyle<Target extends RecipeTarget> = {
	readonly error?: StylingError
	readonly style: StyleInput<Target>
}

/**
 * Resolves one recipe selection using deferred inputs so concurrent rendering can keep
 * urgent updates responsive while style recomputation catches up.
 */
export function useRecipeStyle<Target extends RecipeTarget, Variants extends VariantSchema>(
	recipe: RecipeDefinition<Target, Variants>,
	selection?: RecipeSelection<Variants>,
	overrides?: StyleInput<Target>
): ResolvedRecipeStyle<Target> {
	const deferredSelection = useDeferredValue(selection)
	const deferredOverrides = useDeferredValue(overrides)
	const resolved = resolveRecipe(recipe, deferredSelection)

	if (resolved.isErr()) {
		return {
			error: resolved.error,
			style: (deferredOverrides ?? {}) as StyleInput<Target>
		}
	}

	return {
		style: mergeRecipeStyle(resolved.value, deferredOverrides)
	}
}
