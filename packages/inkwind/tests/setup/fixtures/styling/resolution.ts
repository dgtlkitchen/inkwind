import type { BaseStyle, StylingErrorCode } from "../../../../src/styling/types/index.ts"

export function createTokenResolutionCases() {
	return [
		{
			expectedPadding: 2,
			name: "normalizeStyle resolves spacing tokens through the theme registry",
			style: {
				padding: "2"
			} satisfies BaseStyle
		}
	]
}

export function createMissingStyleTokenCases(): {
	readonly errorCode: StylingErrorCode
	readonly name: string
	readonly style: BaseStyle
}[] {
	return [
		{
			errorCode: "styling_missing_token_alias",
			name: "normalizeStyle returns typed token alias errors for unknown spacing tokens",
			style: {
				padding: "13" as BaseStyle["padding"]
			}
		}
	]
}
