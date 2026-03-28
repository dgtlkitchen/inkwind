import type { InkwindTheme } from "../types.ts"

/**
 * Semantic overlay geometry constants resolved by the runtime placement engine.
 */
export const placementOffsets = {
	anchorGap: 2,
	modalInset: 2,
	none: 0,
	notificationOffset: 3,
	viewportPadding: 2
} as const satisfies InkwindTheme["placement"]
