import type { InkwindTheme } from "../types.ts"

export const borderStyles = {
	bold: "bold",
	double: "double",
	none: null,
	round: "round",
	single: "single"
} as const satisfies InkwindTheme["borderStyles"]

export const radii = {
	none: {
		horizontal: 0,
		vertical: 0
	},
	rounded: {
		horizontal: 1,
		vertical: 1
	},
	soft: {
		horizontal: 2,
		vertical: 1
	}
} as const satisfies InkwindTheme["radii"]
