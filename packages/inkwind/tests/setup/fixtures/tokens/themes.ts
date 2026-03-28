import type {
	InkwindThemeOverrides,
	PlacementOffsetToken,
	RadiusToken,
	ThemeRole
} from "../../../../src/tokens/types.ts"

export function createThemeRemapCases() {
	return [
		{
			expectedAccent: "blue" as const,
			name: "createTheme remaps semantic colors without mutating defaults",
			override: {
				colors: {
					accent: "blue"
				}
			} satisfies InkwindThemeOverrides
		}
	]
}

export function createThemeOverrideCases() {
	return [
		{
			expectedGap: 4,
			expectedRadius: {
				horizontal: 4,
				vertical: 2
			},
			name: "createTheme deep-merges placement and radius overrides",
			override: {
				placement: {
					anchorGap: 4
				},
				radii: {
					soft: {
						horizontal: 4,
						vertical: 2
					}
				}
			} satisfies InkwindThemeOverrides,
			placement: "anchorGap" as PlacementOffsetToken,
			radius: "soft" as RadiusToken
		}
	]
}

export function createMissingTokenCases() {
	return [
		{
			expectedCode: "token_missing_color" as const,
			name: "missing theme roles produce typed token errors",
			role: "missing-role" as ThemeRole
		},
		{
			expectedCode: "token_missing_radius" as const,
			name: "missing radius tokens produce typed token errors",
			radius: "pill" as RadiusToken
		}
	]
}
