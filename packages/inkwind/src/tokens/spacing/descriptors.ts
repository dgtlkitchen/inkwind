import type { InkwindTheme } from "../types.ts"

/**
 * Canonical spacing scale with negative offsets reserved for margin and positioning use cases.
 */
export const spacingScale = {
	"-1": -1,
	"-2": -2,
	"-3": -3,
	"-4": -4,
	"0": 0,
	"1": 1,
	"2": 2,
	"3": 3,
	"4": 4,
	"5": 5,
	"6": 6,
	"8": 8,
	"10": 10,
	"12": 12
} as const satisfies InkwindTheme["spacing"]

/**
 * Shared spacing aliases consumed by recipes and overlay helpers.
 */
export const spacingAliases = {
	controlGap: "1",
	modalInset: "2",
	notificationOffset: "3",
	overlayGap: "2",
	viewportPadding: "2"
} as const satisfies InkwindTheme["spacingAliases"]
