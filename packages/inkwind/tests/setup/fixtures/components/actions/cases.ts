import { createElement } from "react"
import { Box } from "../../../../../src/primitives/box/Box.tsx"
import { Text } from "../../../../../src/primitives/text/Text.tsx"

export function createButtonCases() {
	return [
		{
			label: "Deploy",
			name: "Button renders typed label content"
		}
	]
}

export function createButtonContentCases() {
	return [
		{
			children: createElement(Box, undefined, createElement(Text, undefined, "Nested label")),
			expected: "Nested label",
			name: "Button accepts structural node content"
		}
	]
}

export function createButtonStyleCases() {
	return [
		{
			disabled: true,
			expected: {
				boxStyle: {
					background: "accent",
					border: {
						color: "focus",
						style: "single"
					}
				},
				textStyle: {
					background: "accent",
					color: "textMuted",
					dim: true
				}
			},
			name: "Button routes mixed recipe styles into separate box and text styles",
			recipeStyle: {
				background: "accent" as const,
				border: {
					color: "border" as const,
					style: "single" as const
				},
				color: "accentContrast" as const
			},
			selected: true
		}
	]
}

export function createButtonErrorCases() {
	return [
		{
			code: "button_press_failed" as const,
			intent: "activate" as const,
			mode: "sync" as const,
			name: "Button wraps synchronously failing onPress callbacks into ButtonError results"
		},
		{
			code: "button_press_failed" as const,
			intent: "toggle" as const,
			mode: "async" as const,
			name: "Button wraps asynchronously failing onPress callbacks into ButtonError results"
		}
	]
}

export function createToggleErrorCases() {
	return [
		{
			code: "toggle_change_failed" as const,
			intent: "activate" as const,
			mode: "sync" as const,
			name: "Toggle wraps synchronously failing onToggle callbacks into ToggleError results"
		},
		{
			code: "toggle_change_failed" as const,
			intent: "toggle" as const,
			mode: "async" as const,
			name: "Toggle wraps asynchronously failing onToggle callbacks into ToggleError results"
		}
	]
}

export function createButtonGroupErrorCases() {
	return [
		{
			code: "button_group_change_failed" as const,
			kind: "change" as const,
			mode: "sync" as const,
			name: "ButtonGroup wraps synchronously failing onChange callbacks into ButtonGroupError results"
		},
		{
			code: "button_group_change_failed" as const,
			kind: "change" as const,
			mode: "async" as const,
			name: "ButtonGroup wraps asynchronously failing onChange callbacks into ButtonGroupError results"
		},
		{
			code: "button_group_press_failed" as const,
			intent: "activate" as const,
			kind: "press" as const,
			mode: "sync" as const,
			name: "ButtonGroup wraps synchronously failing onPress callbacks into ButtonGroupError results"
		},
		{
			code: "button_group_press_failed" as const,
			intent: "toggle" as const,
			kind: "press" as const,
			mode: "async" as const,
			name: "ButtonGroup wraps asynchronously failing onPress callbacks into ButtonGroupError results"
		}
	]
}

export function createSplitButtonErrorCases() {
	return [
		{
			code: "split_button_change_failed" as const,
			kind: "change" as const,
			mode: "sync" as const,
			name: "SplitButton wraps synchronously failing onChange callbacks into SplitButtonError results"
		},
		{
			code: "split_button_change_failed" as const,
			kind: "change" as const,
			mode: "async" as const,
			name: "SplitButton wraps asynchronously failing onChange callbacks into SplitButtonError results"
		},
		{
			code: "split_button_action_failed" as const,
			intent: "activate" as const,
			kind: "press" as const,
			mode: "sync" as const,
			name: "SplitButton wraps synchronously failing onAction callbacks into SplitButtonError results"
		},
		{
			code: "split_button_action_failed" as const,
			intent: "toggle" as const,
			kind: "press" as const,
			mode: "async" as const,
			name: "SplitButton wraps asynchronously failing onAction callbacks into SplitButtonError results"
		}
	]
}
