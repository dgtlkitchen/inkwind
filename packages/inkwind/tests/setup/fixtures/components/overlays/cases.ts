import { createElement } from "react"
import { Box } from "../../../../../src/primitives/box/Box.tsx"
import { Text } from "../../../../../src/primitives/text/Text.tsx"

export function createOverlayCases() {
	return [
		{
			name: "Dialog, Popover, and Tooltip render with preseeded runtime placement"
		}
	]
}

export function createOverlayContentCases() {
	return [
		{
			children: createElement(Box, undefined, createElement(Text, undefined, "Dialog node")),
			expected: "Dialog node",
			kind: "dialog" as const,
			name: "Dialog accepts structural node content"
		},
		{
			children: createElement(Box, undefined, createElement(Text, undefined, "Popover node")),
			expected: "Popover node",
			kind: "popover" as const,
			name: "Popover accepts structural node content"
		},
		{
			children: createElement(Box, undefined, createElement(Text, undefined, "Tooltip node")),
			expected: "Tooltip node",
			kind: "tooltip" as const,
			name: "Tooltip accepts structural node content"
		}
	]
}

export function createOverlayErrorCases() {
	return [
		{
			code: "dialog_open_change_failed" as const,
			kind: "dialog" as const,
			mode: "sync" as const,
			name: "Dialog wraps synchronously failing onOpenChange callbacks into DialogError results"
		},
		{
			code: "dialog_open_change_failed" as const,
			kind: "dialog" as const,
			mode: "async" as const,
			name: "Dialog wraps asynchronously failing onOpenChange callbacks into DialogError results"
		},
		{
			code: "popover_open_change_failed" as const,
			kind: "popover" as const,
			mode: "sync" as const,
			name: "Popover wraps synchronously failing onOpenChange callbacks into PopoverError results"
		},
		{
			code: "popover_open_change_failed" as const,
			kind: "popover" as const,
			mode: "async" as const,
			name: "Popover wraps asynchronously failing onOpenChange callbacks into PopoverError results"
		}
	]
}

export function createOverlayPlacementCases() {
	return [
		{
			kind: "dialog" as const,
			name: "Dialog reseeds placement when reopened after viewport changes"
		},
		{
			kind: "popover" as const,
			name: "Popover reseeds placement when reopened after viewport changes"
		}
	]
}

export function createOverlayDismissCases() {
	return [
		{
			expectedCalls: 0,
			focused: false,
			name: "Popover ignores dismiss input while open but unfocused"
		},
		{
			expectedCalls: 1,
			focused: true,
			name: "Popover handles dismiss input while open and focused"
		}
	]
}
