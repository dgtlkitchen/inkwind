import { createVariantSchema } from "../../variants/schema.ts"
import { createRecipe } from "../index.ts"

export const tabsListRecipe = createRecipe({
	base: {
		gap: "1"
	},
	variants: {}
})

export const tabsPanelVariants = createVariantSchema({
	state: [
		"idle",
		"selected"
	]
} as const)

export const tabsPanelRecipe = createRecipe<typeof tabsPanelVariants, "mixed">({
	base: {
		border: {
			color: "border",
			style: "single"
		},
		paddingX: "2",
		paddingY: "1"
	},
	defaults: {
		state: "selected"
	},
	variants: {
		state: {
			idle: {
				background: "surface",
				color: "text"
			},
			selected: {
				background: "surfaceRaised",
				color: "text"
			}
		}
	}
})
