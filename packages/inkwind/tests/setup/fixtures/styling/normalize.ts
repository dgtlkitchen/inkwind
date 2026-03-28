import type { BaseStyle } from "../../../../src/styling/types/index.ts"

export function createStyleNormalizationCases() {
	return [
		{
			expected: {
				margin: {
					left: 2,
					right: 2
				},
				padding: {
					left: 1,
					right: 1
				}
			},
			name: "normalizeStyle expands spacing shorthands into compiler-ready edges",
			style: {
				marginX: "2",
				padding: "1"
			} satisfies BaseStyle
		}
	]
}

export function createStyleCanonicalizationCases() {
	return [
		{
			expected: {
				padding: {
					bottom: 2,
					left: 1,
					right: 1,
					top: 2
				}
			},
			name: "normalizeStyle canonicalizes inline and block spacing fields",
			style: {
				paddingX: "1",
				paddingY: "2"
			} satisfies BaseStyle
		}
	]
}
