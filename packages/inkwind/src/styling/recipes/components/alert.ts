import { createVariantSchema } from "../../variants/schema.ts"
import { createRecipe } from "../index.ts"

export const alertVariants = createVariantSchema({
	intent: [
		"neutral",
		"info",
		"success",
		"warning",
		"danger"
	]
} as const)

export const alertRecipe = createRecipe<typeof alertVariants, "mixed">({
	base: {
		border: {
			color: "border",
			style: "single"
		},
		paddingX: "2",
		paddingY: "1"
	},
	defaults: {
		intent: "neutral"
	},
	variants: {
		intent: {
			danger: {
				background: "dangerContrast",
				color: "danger"
			},
			info: {
				background: "infoContrast",
				color: "info"
			},
			neutral: {
				background: "surfaceRaised",
				color: "text"
			},
			success: {
				background: "successContrast",
				color: "success"
			},
			warning: {
				background: "warningContrast",
				color: "warning"
			}
		}
	}
})
