import { defaultTheme } from "../../tokens/registry.ts"
import type { AnimationPreset } from "../types.ts"

/**
 * Canonical Motion spring presets used across the package.
 */
export const animationPresets = {
	fast: {
		...defaultTheme.motion.fast,
		name: "fast"
	},
	instant: {
		...defaultTheme.motion.instant,
		name: "instant"
	},
	normal: {
		...defaultTheme.motion.normal,
		name: "normal"
	},
	slow: {
		...defaultTheme.motion.slow,
		name: "slow"
	}
} satisfies Record<AnimationPreset["name"], AnimationPreset>
