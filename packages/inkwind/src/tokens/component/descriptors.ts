import type { InkwindTheme } from "../types.ts"

export const intentRoleAliases = {
	danger: {
		accent: "danger",
		border: "danger",
		surface: "dangerContrast",
		text: "danger"
	},
	info: {
		accent: "info",
		border: "info",
		surface: "infoContrast",
		text: "info"
	},
	neutral: {
		accent: "accent",
		border: "border",
		surface: "surfaceRaised",
		text: "text"
	},
	success: {
		accent: "success",
		border: "success",
		surface: "successContrast",
		text: "success"
	},
	warning: {
		accent: "warning",
		border: "warning",
		surface: "warningContrast",
		text: "warning"
	}
} as const satisfies InkwindTheme["intents"]

export const componentRoles = {
	button: {
		accent: {
			border: "accent",
			contrast: "accentContrast",
			solid: "accent"
		},
		danger: {
			border: "danger",
			contrast: "dangerContrast",
			solid: "danger"
		},
		info: {
			border: "info",
			contrast: "infoContrast",
			solid: "info"
		},
		neutral: {
			border: "border",
			contrast: "text",
			solid: "surfaceRaised"
		},
		success: {
			border: "success",
			contrast: "successContrast",
			solid: "success"
		},
		warning: {
			border: "warning",
			contrast: "warningContrast",
			solid: "warning"
		}
	},
	disabledText: "disabledText",
	focusRing: "focusRing",
	mutedText: "textMuted",
	sizes: {
		lg: {
			gap: "1",
			paddingX: "3",
			paddingY: "1"
		},
		md: {
			gap: "1",
			paddingX: "2",
			paddingY: "1"
		},
		sm: {
			paddingX: "1"
		}
	},
	states: {
		default: {},
		disabled: {
			color: "textMuted",
			dim: true
		},
		selected: {
			border: "focus"
		}
	},
	surfaceElevation: {
		base: "surface",
		raised: "surfaceElevated"
	}
} as const satisfies InkwindTheme["component"]
