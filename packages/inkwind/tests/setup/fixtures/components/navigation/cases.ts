import { createElement } from "react"
import { Box } from "../../../../../src/primitives/box/Box.tsx"
import { Text } from "../../../../../src/primitives/text/Text.tsx"

export function createNavigationCases() {
	return [
		{
			name: "Tabs and Command render navigation content"
		}
	]
}

export function createTabSelectionCases() {
	return [
		{
			defaultValue: "two",
			expectedContent: "One body",
			expectedSelectedId: "one",
			items: [
				{
					content: "One body",
					id: "one",
					label: "One"
				},
				{
					content: "Two body",
					disabled: true,
					id: "two",
					label: "Two"
				}
			],
			name: "Tabs reseat disabled default selections"
		}
	]
}

export function createTabContentCases() {
	return [
		{
			expected: "Architecture body",
			items: [
				{
					content: createElement(
						Box,
						undefined,
						createElement(Text, undefined, "Architecture body")
					),
					id: "architecture",
					label: "Architecture"
				}
			],
			name: "Tabs panel accepts structural node content"
		}
	]
}

export function createNavigationErrorCases() {
	return [
		{
			code: "command_query_change_failed" as const,
			kind: "command-query" as const,
			mode: "sync" as const,
			name: "Command wraps synchronously failing onQueryChange callbacks into CommandError results"
		},
		{
			code: "command_query_change_failed" as const,
			kind: "command-query" as const,
			mode: "async" as const,
			name: "Command wraps asynchronously failing onQueryChange callbacks into CommandError results"
		},
		{
			code: "command_select_failed" as const,
			kind: "command-select" as const,
			mode: "sync" as const,
			name: "Command wraps synchronously failing onSelect callbacks into CommandError results"
		},
		{
			code: "command_select_failed" as const,
			kind: "command-select" as const,
			mode: "async" as const,
			name: "Command wraps asynchronously failing onSelect callbacks into CommandError results"
		},
		{
			code: "tabs_change_failed" as const,
			kind: "tabs" as const,
			mode: "sync" as const,
			name: "Tabs wraps synchronously failing onChange callbacks into TabsError results"
		},
		{
			code: "tabs_change_failed" as const,
			kind: "tabs" as const,
			mode: "async" as const,
			name: "Tabs wraps asynchronously failing onChange callbacks into TabsError results"
		},
		{
			code: "accordion_change_failed" as const,
			kind: "accordion" as const,
			mode: "sync" as const,
			name: "Accordion wraps synchronously failing onExpandedChange callbacks into AccordionError results"
		},
		{
			code: "accordion_change_failed" as const,
			kind: "accordion" as const,
			mode: "async" as const,
			name: "Accordion wraps asynchronously failing onExpandedChange callbacks into AccordionError results"
		},
		{
			code: "dropdown_menu_open_failed" as const,
			kind: "dropdown-open" as const,
			mode: "sync" as const,
			name: "DropdownMenu wraps synchronously failing onOpenChange callbacks into DropdownMenuError results"
		},
		{
			code: "dropdown_menu_open_failed" as const,
			kind: "dropdown-open" as const,
			mode: "async" as const,
			name: "DropdownMenu wraps asynchronously failing onOpenChange callbacks into DropdownMenuError results"
		},
		{
			code: "dropdown_menu_select_failed" as const,
			kind: "dropdown-select" as const,
			mode: "sync" as const,
			name: "DropdownMenu wraps synchronously failing onSelect callbacks into DropdownMenuError results"
		},
		{
			code: "dropdown_menu_select_failed" as const,
			kind: "dropdown-select" as const,
			mode: "async" as const,
			name: "DropdownMenu wraps asynchronously failing onSelect callbacks into DropdownMenuError results"
		},
		{
			code: "menubar_select_failed" as const,
			kind: "menubar-select" as const,
			mode: "sync" as const,
			name: "Menubar wraps synchronously failing onSelect callbacks into MenubarError results"
		},
		{
			code: "menubar_select_failed" as const,
			kind: "menubar-select" as const,
			mode: "async" as const,
			name: "Menubar wraps asynchronously failing onSelect callbacks into MenubarError results"
		},
		{
			code: "sidebar_change_failed" as const,
			kind: "sidebar" as const,
			mode: "sync" as const,
			name: "Sidebar wraps synchronously failing onChange callbacks into SidebarError results"
		},
		{
			code: "sidebar_change_failed" as const,
			kind: "sidebar" as const,
			mode: "async" as const,
			name: "Sidebar wraps asynchronously failing onChange callbacks into SidebarError results"
		}
	]
}

export function createCommandSelectionCases() {
	return [
		{
			expectedSelectedId: "build",
			name: "Command activates the first visible match after query changes settle",
			query: "b"
		}
	]
}

export function createCommandInputCases() {
	return [
		{
			expectedQueryCalls: [
				" "
			],
			input: " ",
			key: {},
			name: "Command treats space as query input without selecting the active item"
		}
	]
}

export function createCollectionNavigationCases() {
	return [
		{
			expectedSelectedId: "two",
			key: {
				rightArrow: true
			},
			name: "useCollectionNavigation moves horizontal selections with the right arrow",
			orientation: "horizontal" as const
		},
		{
			expectedSelectedId: "two",
			key: {
				downArrow: true
			},
			name: "useCollectionNavigation moves vertical selections with the down arrow",
			orientation: "vertical" as const
		}
	]
}

export function createNavigationFocusCases() {
	return [
		{
			kind: "accordion" as const,
			name: "Accordion disables its input binding while unfocused"
		},
		{
			kind: "dropdown-menu" as const,
			name: "DropdownMenu disables its input binding while unfocused"
		},
		{
			kind: "menubar" as const,
			name: "Menubar disables its input binding while unfocused"
		},
		{
			kind: "sidebar" as const,
			name: "Sidebar disables its input binding while unfocused"
		}
	]
}

export function createSidebarControlledCases() {
	return [
		{
			expectedCalls: [
				"docs"
			] as const,
			name: "Sidebar commits the focused item when controlled"
		}
	]
}

export function createControlledTabSyncCases() {
	return [
		{
			initialValue: "one",
			name: "Tabs ignores parent-driven controlled value sync without emitting onChange",
			nextValue: "two"
		}
	]
}
