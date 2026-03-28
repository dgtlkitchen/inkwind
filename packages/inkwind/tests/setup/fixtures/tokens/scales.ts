import type {
	BorderStyleToken,
	ButtonToneToken,
	ComponentRole,
	MotionRole,
	MotionToken,
	RadiusToken,
	SpacingAlias,
	SpacingToken,
	SurfaceElevation,
	TypographyRole
} from "../../../../src/tokens/types.ts"

export function createSpacingScaleCases() {
	return [
		{
			expected: 2,
			name: "spacing tokens resolve to numeric values",
			token: "2" as SpacingToken
		},
		{
			alias: "overlayGap" as SpacingAlias,
			expected: "2" as const,
			name: "spacing aliases resolve to canonical spacing tokens"
		}
	]
}

export function createBorderScaleCases() {
	return [
		{
			border: "single" as BorderStyleToken,
			expectedBorder: "single" as const,
			expectedRadius: {
				horizontal: 2,
				vertical: 1
			},
			name: "border and radius tokens resolve through typed lookup tables",
			radius: "soft" as RadiusToken
		}
	]
}

export function createMotionScaleCases() {
	return [
		{
			expectedMotion: {
				damping: 28,
				duration: 120,
				stiffness: 320
			},
			motion: "fast" as MotionToken,
			name: "motion tokens resolve to animation descriptors"
		},
		{
			expectedRole: "instant" as const,
			name: "motion roles resolve to canonical motion tokens",
			role: "selection" as MotionRole
		}
	]
}

export function createComponentScaleCases() {
	return [
		{
			expectedButton: {
				border: "accent",
				contrast: "accentContrast",
				solid: "accent"
			},
			name: "button tones resolve through component role tables",
			tone: "accent" as ButtonToneToken
		},
		{
			expectedRole: "focusRing" as const,
			name: "component roles resolve to semantic theme roles",
			role: "focusRing" as ComponentRole
		},
		{
			elevation: "raised" as SurfaceElevation,
			expectedElevation: "surfaceElevated" as const,
			name: "surface elevations resolve to component background roles"
		}
	]
}

export function createTypographyScaleCases() {
	return [
		{
			expected: {
				bold: true,
				underline: true
			},
			name: "typography roles expose terminal emphasis presets",
			role: "heading" as TypographyRole
		},
		{
			expected: {
				inverse: true
			},
			name: "kbd typography roles expose inverse emphasis",
			role: "kbd" as TypographyRole
		}
	]
}
