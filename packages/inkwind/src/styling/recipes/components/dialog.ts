import { createVariantSchema } from "../../variants/schema.ts"
import { createRecipe } from "../index.ts"

export const dialogVariants = createVariantSchema({
	tone: [
		"modal"
	]
} as const)

export const dialogCardRecipe = createRecipe<typeof dialogVariants>({
	base: {
		background: "surfaceRaised",
		border: {
			color: "focus",
			style: "double"
		},
		paddingX: "2",
		paddingY: "1",
		position: "absolute"
	},
	defaults: {
		tone: "modal"
	},
	variants: {
		tone: {
			modal: {}
		}
	}
})
