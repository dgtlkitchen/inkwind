import { type DOMElement, Box as InkBox, useCursor } from "ink"
import { useRef } from "react"
import { compactBoxProps, useCompiledStyle } from "../../../primitives/shared/render.tsx"
import { Stack } from "../../../primitives/stack/Stack.tsx"
import { Text } from "../../../primitives/text/Text.tsx"
import type { BoxStyle, TextStyle } from "../../../styling/types/index.ts"
import { resolveCursorPosition } from "./cursor.ts"
import { useTextInputState } from "./state.ts"
import type { InputProps } from "./types.ts"

function resolveBorderColor(active: boolean, invalid: boolean | undefined) {
	if (invalid) {
		return "danger"
	}

	if (active) {
		return "focus"
	}

	return "border"
}

function resolveDisplay(currentValue: string, invalid: boolean | undefined, placeholder: string) {
	if (!currentValue) {
		return {
			text: placeholder,
			textStyle: {
				color: "textMuted",
				dim: true
			} satisfies TextStyle
		}
	}

	return {
		text: currentValue,
		textStyle: {
			color: invalid ? "danger" : "text"
		} satisfies TextStyle
	}
}

/**
 * Terminal-native text input with placeholder, submit, suggestion, and cursor support.
 */
export function Input({
	active = true,
	defaultValue,
	disabled,
	invalid,
	onChange,
	onSubmit,
	placeholder = "Type here",
	style,
	suggestions = [],
	value
}: InputProps) {
	const frameRef = useRef<DOMElement | null>(null)
	const { setCursorPosition } = useCursor()
	const state = useTextInputState({
		active,
		defaultValue,
		disabled,
		onChange,
		onSubmit,
		suggestions,
		value
	})
	const visualStyle: BoxStyle = {
		...style,
		border: {
			color: resolveBorderColor(active, invalid),
			style: "single"
		},
		paddingX: "1"
	}
	const compiled = useCompiledStyle("box", visualStyle)
	const display = resolveDisplay(state.currentValue, invalid, placeholder)

	setCursorPosition(
		state.isActive
			? resolveCursorPosition(frameRef.current, state.cursor.line, state.cursor.column)
			: undefined
	)

	return (
		<Stack
			style={{
				gap: "1"
			}}>
			<InkBox
				ref={frameRef}
				{...compactBoxProps(compiled.boxProps)}>
				<Text style={display.textStyle}>{display.text}</Text>
			</InkBox>
			{state.suggestion ? (
				<Text
					style={{
						color: "textMuted"
					}}>
					Tab to accept: {state.suggestion}
				</Text>
			) : null}
		</Stack>
	)
}
