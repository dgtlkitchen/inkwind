import { createElement } from "react"
import { Box } from "../../../../../src/primitives/box/Box.tsx"
import { Text } from "../../../../../src/primitives/text/Text.tsx"

export function createTableCases() {
	return [
		{
			name: "Table renders headers and cells"
		}
	]
}

export function createTableContentCases() {
	return [
		{
			cells: [
				createElement(Box, undefined, createElement(Text, undefined, "Compiler"))
			],
			expected: "Compiler",
			name: "Table accepts structural node cell content"
		}
	]
}

export function createTableSelectionCases() {
	return [
		{
			defaultSelectedId: "missing",
			expectedSelectedId: "compiler",
			name: "Table reseats invalid default selections",
			rows: [
				{
					cells: [
						"Compiler",
						"Ready"
					],
					id: "compiler"
				}
			]
		}
	]
}

export function createTableErrorCases() {
	return [
		{
			code: "table_select_failed" as const,
			mode: "sync" as const,
			name: "Table wraps synchronously failing onSelect callbacks into TableError results",
			rowId: "compiler"
		},
		{
			code: "table_select_failed" as const,
			mode: "async" as const,
			name: "Table wraps asynchronously failing onSelect callbacks into TableError results",
			rowId: "compiler"
		}
	]
}

export function createTreeCases() {
	return [
		{
			defaultExpandedIds: [
				"docs"
			],
			expected: [
				"Docs",
				"Getting Started"
			] as const,
			name: "Tree renders expanded nested items"
		}
	]
}

export function createTreeErrorCases() {
	return [
		{
			code: "tree_expand_failed" as const,
			kind: "expand" as const,
			mode: "sync" as const,
			name: "Tree wraps synchronously failing onExpandedChange callbacks into TreeError results"
		},
		{
			code: "tree_expand_failed" as const,
			kind: "expand" as const,
			mode: "async" as const,
			name: "Tree wraps asynchronously failing onExpandedChange callbacks into TreeError results"
		},
		{
			code: "tree_select_failed" as const,
			kind: "select" as const,
			mode: "sync" as const,
			name: "Tree wraps synchronously failing onSelect callbacks into TreeError results"
		},
		{
			code: "tree_select_failed" as const,
			kind: "select" as const,
			mode: "async" as const,
			name: "Tree wraps asynchronously failing onSelect callbacks into TreeError results"
		}
	]
}

export function createTreeInteractionCases() {
	return [
		{
			callbackMode: "sync" as const,
			expectedExpandedIds: [
				[
					"docs"
				]
			] as const,
			expectedVisibleIds: [
				"docs",
				"getting-started"
			] as const,
			kind: "expand" as const,
			name: "Tree expands the active branch through keyboard input"
		},
		{
			callbackMode: "async-resolve" as const,
			expectedExpandedIds: [
				[
					"docs"
				]
			] as const,
			expectedVisibleIds: [
				"docs",
				"getting-started"
			] as const,
			kind: "expand" as const,
			name: "Tree expands immediately while an async onExpandedChange callback is still pending"
		},
		{
			callbackMode: "async-reject" as const,
			expectedExpandedIds: [
				[
					"docs"
				]
			] as const,
			expectedVisibleIds: [
				"docs",
				"getting-started"
			] as const,
			kind: "expand" as const,
			name: "Tree keeps the expanded branch after an async onExpandedChange callback rejects"
		},
		{
			kind: "select" as const,
			name: "Tree selects the focused child through keyboard input"
		}
	]
}
