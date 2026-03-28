function createMixedSelectionItems() {
	return [
		{
			disabled: false,
			id: "a"
		},
		{
			disabled: true,
			id: "b"
		},
		{
			disabled: false,
			id: "c"
		}
	]
}

function createFullyDisabledItems() {
	return [
		{
			disabled: true,
			id: "a"
		},
		{
			disabled: true,
			id: "b"
		}
	]
}

export function createStableCollectionCases() {
	return [
		{
			currentId: "a",
			delta: 1 as const,
			expected: "c",
			items: createMixedSelectionItems(),
			name: "selection skips disabled items"
		},
		{
			currentId: "b",
			delta: 1 as const,
			expected: "c",
			items: createMixedSelectionItems(),
			name: "selection advances from a disabled current item to the next enabled item"
		},
		{
			currentId: "a",
			delta: -1 as const,
			expected: "c",
			items: createMixedSelectionItems(),
			name: "selection wraps backward to the previous enabled item"
		},
		{
			currentId: undefined,
			delta: -1 as const,
			expected: "c",
			items: [
				{
					disabled: false,
					id: "a"
				},
				{
					disabled: false,
					id: "c"
				}
			],
			name: "selection starts from the collection edge when no item is selected"
		},
		{
			currentId: "a",
			delta: 1 as const,
			expected: undefined,
			items: createFullyDisabledItems(),
			name: "selection returns undefined when every item is disabled"
		}
	]
}

export function createOrderedLookupCases() {
	return [
		{
			expected: "beta",
			items: [
				{
					id: "a",
					value: "alpha"
				},
				{
					id: "b",
					value: "beta"
				}
			],
			key: "b",
			name: "indexById builds a direct ordered lookup"
		}
	]
}

export function createStructuralSharingCases() {
	return [
		{
			expectedValue: "updated",
			items: [
				{
					id: "a",
					value: "first"
				},
				{
					id: "b",
					value: "second"
				}
			],
			name: "upsert keeps item order stable when replacing",
			nextItem: {
				id: "b",
				value: "updated"
			},
			sameReference: false
		},
		{
			expectedValue: "stable",
			items: [
				{
					id: "a",
					value: "stable"
				}
			],
			name: "upsert preserves structural sharing when the same item is reused",
			nextItem: {
				id: "a",
				value: "stable"
			},
			sameReference: true
		}
	]
}
