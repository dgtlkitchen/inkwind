import type { AccentColor, ColorStep, GrayColor, TerminalColor, ThemeRole } from "../types.ts"

export const accentColorScales = {
	blue: {
		"1": "blue",
		"2": "blueBright",
		"3": "whiteBright"
	},
	cyan: {
		"1": "cyan",
		"2": "cyanBright",
		"3": "whiteBright"
	},
	green: {
		"1": "green",
		"2": "greenBright",
		"3": "whiteBright"
	},
	magenta: {
		"1": "magenta",
		"2": "magentaBright",
		"3": "whiteBright"
	},
	red: {
		"1": "red",
		"2": "redBright",
		"3": "whiteBright"
	},
	yellow: {
		"1": "yellow",
		"2": "yellowBright",
		"3": "whiteBright"
	}
} as const satisfies Record<AccentColor, Record<ColorStep, TerminalColor>>

export const grayColorScales = {
	gray: {
		"1": "black",
		"2": "gray",
		"3": "whiteBright"
	},
	slate: {
		"1": "black",
		"2": "gray",
		"3": "whiteBright"
	}
} as const satisfies Record<GrayColor, Record<ColorStep, TerminalColor>>

export const themeColorRoles = {
	accent: accentColorScales.cyan["1"],
	accentContrast: "black",
	border: grayColorScales.gray["2"],
	canvas: "black",
	danger: accentColorScales.red["1"],
	dangerContrast: "white",
	disabledText: grayColorScales.gray["2"],
	focus: accentColorScales.yellow["1"],
	focusRing: accentColorScales.yellow["1"],
	indicator: accentColorScales.cyan["1"],
	info: accentColorScales.blue["1"],
	infoContrast: "white",
	solid: accentColorScales.cyan["1"],
	success: accentColorScales.green["1"],
	successContrast: "black",
	surface: "whiteBright",
	surfaceElevated: "#e7f4ff",
	surfaceMuted: grayColorScales.gray["2"],
	surfaceRaised: "whiteBright",
	text: "white",
	textMuted: grayColorScales.gray["2"],
	textSubtle: grayColorScales.gray["2"],
	track: grayColorScales.slate["2"],
	warning: accentColorScales.yellow["1"],
	warningContrast: "black"
} as const satisfies Record<ThemeRole, TerminalColor>
