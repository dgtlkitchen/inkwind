export function createPositionFieldCases() {
	return [
		{
			expectedCode: "styling_conflicting_style_mode" as const,
			name: "normalizeStyle rejects offsets unless position is absolute",
			style: {
				top: "1" as const
			}
		}
	]
}

export function createInsetCanonicalizationCases() {
	return [
		{
			expected: {
				bottom: 2,
				left: 2,
				right: 2,
				top: 2
			},
			name: "normalizeStyle expands absolute inset into all placement edges",
			style: {
				inset: "2" as const,
				position: "absolute" as const
			}
		},
		{
			expected: {
				left: -1
			},
			name: "normalizeStyle allows negative spacing tokens on absolute offsets",
			style: {
				left: "-1" as const,
				position: "absolute" as const
			}
		}
	]
}
