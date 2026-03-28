import { describe, expect, test } from "bun:test"
import { createRecipe, resolveRecipe } from "../../../src/styling/recipes/index.ts"
import {
	createCompoundVariantCases,
	createRecipeDefaultCases,
	createVariantMergeCases
} from "../../setup/fixtures/styling/recipes.ts"

const standardRecipe = createRecipe<{
	readonly intent: readonly [
		"primary",
		"secondary"
	]
}>({
	base: {
		paddingX: "1"
	},
	compound: [
		{
			style: {
				border: {
					color: "focus",
					style: "single"
				}
			},
			when: {
				intent: "primary"
			}
		}
	],
	defaults: {
		intent: "secondary"
	},
	variants: {
		intent: {
			primary: {
				background: "accent"
			},
			secondary: {
				background: "surfaceRaised"
			}
		}
	}
})

const falsyRecipe = createRecipe<{
	readonly tone: readonly [
		"",
		"accent"
	]
}>({
	compound: [
		{
			style: {
				border: {
					color: "focus",
					style: "single"
				}
			},
			when: {
				tone: ""
			}
		}
	],
	defaults: {
		tone: "accent"
	},
	variants: {
		tone: {
			"": {
				background: "canvas"
			},
			accent: {
				background: "accent"
			}
		}
	}
})

const textRecipe = createRecipe<
	{
		readonly tone: readonly [
			"strong",
			"subtle"
		]
	},
	"text"
>({
	base: {
		wrap: true
	},
	defaults: {
		tone: "subtle"
	},
	variants: {
		tone: {
			strong: {
				bold: true,
				color: "text"
			},
			subtle: {
				color: "textMuted",
				dim: true
			}
		}
	}
})

describe("styling/recipes", () => {
	test.each(createRecipeDefaultCases())("$name", ({ expectedBackground, selection }) => {
		const style = resolveRecipe(standardRecipe, selection)._unsafeUnwrap()
		expect(style.background).toBe(expectedBackground)
	})

	test.each(createVariantMergeCases())("$name", ({ expected, selection }) => {
		const style = resolveRecipe(standardRecipe, selection)._unsafeUnwrap()
		expect(style).toMatchObject(expected)
	})

	test.each(createCompoundVariantCases())("$name", ({ expected, selection }) => {
		const style = resolveRecipe(falsyRecipe, selection)._unsafeUnwrap()
		expect(style).toMatchObject({
			background: expected.background
		})
		expect(style).toMatchObject({
			border: {
				color: expected.borderColor
			}
		})
	})

	test("resolveRecipe keeps text-target recipes on the text-only surface", () => {
		const style = resolveRecipe(textRecipe, {
			tone: "strong"
		})._unsafeUnwrap()

		expect(style).toMatchObject({
			bold: true,
			color: "text",
			wrap: true
		})
		expect(style).not.toHaveProperty("paddingX")
	})
})
