import { componentRoles } from "../../../tokens/component/descriptors.ts"
import { createVariantSchema } from "../../variants/schema.ts"
import { createRecipe } from "../index.ts"

export const buttonVariants = createVariantSchema({
	size: [
		"sm",
		"md",
		"lg"
	],
	state: [
		"default",
		"disabled",
		"selected"
	],
	tone: [
		"accent",
		"neutral",
		"info",
		"success",
		"warning",
		"danger"
	],
	variant: [
		"ghost",
		"outline",
		"solid"
	]
} as const)

export const buttonRecipe = createRecipe<typeof buttonVariants, "mixed">({
	base: {
		align: "center",
		border: {
			color: "border",
			style: "single"
		},
		display: "flex",
		justify: "center"
	},
	defaults: {
		size: "md",
		state: "default",
		tone: "accent",
		variant: "solid"
	},
	variants: {
		size: {
			lg: componentRoles.sizes.lg,
			md: componentRoles.sizes.md,
			sm: componentRoles.sizes.sm
		},
		state: {
			default: {},
			disabled: componentRoles.states.disabled,
			selected: {
				border: {
					color: componentRoles.states.selected.border,
					style: "single"
				}
			}
		},
		tone: {
			accent: {
				background: componentRoles.button.accent.solid,
				color: componentRoles.button.accent.contrast
			},
			danger: {
				background: componentRoles.button.danger.solid,
				color: componentRoles.button.danger.contrast
			},
			info: {
				background: componentRoles.button.info.solid,
				color: componentRoles.button.info.contrast
			},
			neutral: {
				background: componentRoles.button.neutral.solid,
				color: componentRoles.button.neutral.contrast
			},
			success: {
				background: componentRoles.button.success.solid,
				color: componentRoles.button.success.contrast
			},
			warning: {
				background: componentRoles.button.warning.solid,
				color: componentRoles.button.warning.contrast
			}
		},
		variant: {
			ghost: {
				background: "canvas",
				border: {
					color: "canvas",
					style: "none"
				},
				color: "text"
			},
			outline: {
				background: "canvas",
				color: "text"
			},
			solid: {}
		}
	}
})
