import { createTheme } from "../../../../src/tokens/theme.ts"
import type { InkwindThemeOverrides } from "../../../../src/tokens/types.ts"

function createRuntimeHookBoundaryCases() {
	const expectedError =
		"[runtime:runtime_provider_missing] InkwindProvider is required before using runtime hooks."

	return [
		{
			expectedError,
			expectedWarningCount: 3,
			name: "useInkwindRuntime reports the missing provider boundary once per root, shares one fallback runtime inside a root, and isolates separate provider-less roots"
		},
		{
			expectedError,
			expectedWarningCount: 1,
			name: "useInkwindRuntime falls back to one detached runtime when owner lookup is unavailable and only warns once across provider-less roots",
			ownerLookup: "detached" as const
		}
	]
}

function createManagedProviderThemeCases() {
	const defaultTheme = createTheme()

	return [
		{
			expected: {
				accent: defaultTheme.colors.accent,
				placementSm: defaultTheme.placement.anchorGap
			},
			initialTheme: {
				colors: {
					accent: "yellow"
				},
				placement: {
					anchorGap: 5
				}
			} satisfies InkwindThemeOverrides,
			name: "InkwindProvider restores the default theme after removing an owned runtime override"
		}
	]
}

export { createManagedProviderThemeCases, createRuntimeHookBoundaryCases }
