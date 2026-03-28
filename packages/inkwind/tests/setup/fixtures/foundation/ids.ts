export function createNormalizedStyleKeyCases() {
	return [
		{
			expected: true,
			left: [
				"box",
				{
					color: "accent",
					padding: "1"
				}
			],
			name: "stable keys ignore object property order",
			right: [
				"box",
				{
					color: "accent",
					padding: "1"
				}
			]
		},
		{
			expected: false,
			left: [],
			name: "stable keys preserve optional array slots",
			right: [
				undefined
			]
		},
		{
			expected: false,
			left: [
				[]
			],
			name: "stable keys preserve nested optional array slots",
			right: [
				[
					undefined
				]
			]
		}
	]
}

export function createComponentIdCases() {
	return [
		{
			expected: "tabs:overview",
			name: "component ids normalize scope and name segments",
			nameValue: "Overview",
			scope: "Tabs"
		},
		{
			expected: "a-b:b-c",
			name: "component ids keep segment delimiters unambiguous",
			nameValue: "B:C",
			scope: "A:B"
		}
	]
}

export function createCollectionIdCases() {
	return [
		{
			expected: "table:alpha-1-beta",
			name: "collection ids normalize punctuation and spacing",
			nameValue: "Alpha 1 ! Beta",
			scope: "Table"
		},
		{
			expected: "table:segment-x-x-x",
			name: "collection ids keep punctuation-only segments unique",
			nameValue: "!!!",
			scope: "Table"
		}
	]
}
