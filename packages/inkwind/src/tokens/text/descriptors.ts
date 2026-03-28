import type { InkwindTheme } from "../types.ts"

export const typographyRoles = {
	body: {},
	emphasis: {
		bold: true
	},
	heading: {
		bold: true,
		underline: true
	},
	kbd: {
		inverse: true
	},
	label: {
		bold: true
	},
	muted: {
		dim: true
	},
	subtle: {
		dim: true
	}
} as const satisfies InkwindTheme["text"]
