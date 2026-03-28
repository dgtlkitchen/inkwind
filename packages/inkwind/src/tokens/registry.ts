import { motionAliases, motionRoles } from "./animation/descriptors.ts"
import { borderStyles, radii } from "./border/descriptors.ts"
import { themeColorRoles } from "./color/descriptors.ts"
import { componentRoles, intentRoleAliases } from "./component/descriptors.ts"
import { placementOffsets } from "./layout/descriptors.ts"
import { spacingAliases, spacingScale } from "./spacing/descriptors.ts"
import { typographyRoles } from "./text/descriptors.ts"
import type { InkwindTheme } from "./types.ts"

/**
 * Canonical package theme used by default by the runtime.
 */
export const defaultTheme = {
	borderStyles,
	colors: themeColorRoles,
	component: componentRoles,
	intents: intentRoleAliases,
	motion: motionAliases,
	motionRoles,
	placement: placementOffsets,
	radii,
	spacing: spacingScale,
	spacingAliases,
	text: typographyRoles
} satisfies InkwindTheme
