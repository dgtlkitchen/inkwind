import { createVariantSchema } from "../../variants/schema.ts"
import { createRecipe } from "../index.ts"

export const badgeVariants = createVariantSchema({
	tone: [
		"accent",
		"neutral",
		"info",
		"success",
		"warning",
		"danger"
	]
} as const)

export const badgeRecipe = createRecipe<typeof badgeVariants, "mixed">({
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
				background: "accent",
				color: "accentContrast"
			},
			danger: {
				background: "danger",
				color: "dangerContrast"
			},
			info: {
				background: "info",
				color: "infoContrast"
			},
			neutral: {
				background: "surfaceRaised",
				color: "text"
			},
			success: {
				background: "success",
				color: "successContrast"
			},
			warning: {
				background: "warning",
				color: "warningContrast"
			}
		}
	}
})
