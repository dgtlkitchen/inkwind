import type { InkwindTheme } from "../types.ts"

export const motionAliases = {
	fast: {
		damping: 28,
		duration: 120,
		easing: "easeOut",
		stiffness: 320
	},
	instant: {
		damping: 1,
		duration: 0,
		easing: "linear",
		stiffness: 1
	},
	normal: {
		damping: 24,
		duration: 180,
		easing: "easeInOut",
		stiffness: 260
	},
	slow: {
		damping: 20,
		duration: 260,
		easing: "easeIn",
		stiffness: 180
	}
} as const satisfies InkwindTheme["motion"]

export const motionRoles = {
	enter: "normal",
	exit: "fast",
	focus: "fast",
	selection: "instant"
} as const satisfies InkwindTheme["motionRoles"]
