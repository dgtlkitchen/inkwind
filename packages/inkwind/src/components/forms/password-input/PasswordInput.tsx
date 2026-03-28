import { type DOMElement, Box as InkBox, useCursor, useInput } from "ink"
import { useEffect, useRef, useState, useTransition } from "react"
import { compactBoxProps, useCompiledStyle } from "../../../primitives/shared/render.tsx"
import { Stack } from "../../../primitives/stack/Stack.tsx"
import { Text } from "../../../primitives/text/Text.tsx"
import type { BoxStyle, TextStyle } from "../../../styling/types/index.ts"
import { resolveCursorPosition } from "../input/cursor.ts"
import { useTextInputState } from "../input/state.ts"
import type { PasswordInputProps } from "./types.ts"

function resolveBorderColor(active: boolean, invalid: boolean | undefined) {
	if (invalid) {
		return "danger"
	}

	if (active) {
		return "focus"
	}

	return "border"
}

function resolveDisplay({
	currentValue,
	invalid,
	mask,
	placeholder,
	revealed
}: {
	readonly currentValue: string
	readonly invalid: boolean | undefined
	readonly mask: string
	readonly placeholder: string
	readonly revealed: boolean
}) {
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
		text: revealed ? currentValue : mask.repeat(currentValue.length),
		textStyle: {
			color: invalid ? "danger" : "text"
		} satisfies TextStyle
	}
}

function createPasswordStyle(
	active: boolean,
	invalid: boolean | undefined,
	style: PasswordInputProps["style"]
): BoxStyle {
	return {
		...style,
		border: {
			color: resolveBorderColor(active, invalid),
			style: "single"
		},
		paddingX: "1"
	}
}

function PasswordInputHint({ revealed }: { readonly revealed: boolean }) {
	return (
		<Text
			style={{
				color: "textMuted"
			}}>
			Ctrl+R to {revealed ? "hide" : "show"} password
		</Text>
	)
}

function usePasswordReveal({
	active,
	currentRevealed,
	disabled,
	onRevealChange,
	revealed,
	setInternalRevealed,
	startTransition
}: {
	readonly active: boolean
	readonly currentRevealed: boolean
	readonly disabled: boolean | undefined
	readonly onRevealChange: PasswordInputProps["onRevealChange"]
	readonly revealed: PasswordInputProps["revealed"]
	readonly setInternalRevealed: (revealed: boolean) => void
	readonly startTransition: ReturnType<typeof useTransition>[1]
}) {
	useEffect(() => {
		if (revealed !== undefined) {
			setInternalRevealed(revealed)
		}
	}, [
		revealed,
		setInternalRevealed
	])

	useInput(
		(input, key) => {
			if (!(active && !disabled)) {
				return
			}

			if (!(key.ctrl && input.toLowerCase() === "r")) {
				return
			}

			const nextRevealed = !currentRevealed
			if (revealed === undefined) {
				startTransition(() => {
					setInternalRevealed(nextRevealed)
				})
			}

			onRevealChange?.(nextRevealed)
		},
		{
			isActive: active && !disabled
		}
	)
}

export function PasswordInput({
	active = true,
	defaultRevealed,
	defaultValue,
	disabled,
	invalid,
	mask = "*",
	onChange,
	onRevealChange,
	onSubmit,
	placeholder = "Enter password",
	revealed,
	style,
	suggestions = [],
	value
}: PasswordInputProps) {
	const frameRef = useRef<DOMElement | null>(null)
	const { setCursorPosition } = useCursor()
	const [internalRevealed, setInternalRevealed] = useState(defaultRevealed ?? false)
	const [, startTransition] = useTransition()
	const currentRevealed = revealed ?? internalRevealed
	const state = useTextInputState({
		active,
		defaultValue,
		disabled,
		onChange,
		onSubmit,
		suggestions,
		value
	})
	const compiled = useCompiledStyle("box", createPasswordStyle(active, invalid, style))
	const display = resolveDisplay({
		currentValue: state.currentValue,
		invalid,
		mask,
		placeholder,
		revealed: currentRevealed
	})

	usePasswordReveal({
		active,
		currentRevealed,
		disabled,
		onRevealChange,
		revealed,
		setInternalRevealed,
		startTransition
	})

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
			<PasswordInputHint revealed={currentRevealed} />
		</Stack>
	)
}
