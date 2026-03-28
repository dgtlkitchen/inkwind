import { type Key, useInput } from "ink"
import type { Dispatch, SetStateAction } from "react"
import { useDeferredValue, useEffect, useState, useTransition } from "react"
import { formatError } from "../../../errors/format.ts"
import { runInputChange, runInputSubmit } from "./errors.ts"
import type { InputProps } from "./types.ts"

type TextStateOptions = Pick<
	InputProps,
	"active" | "defaultValue" | "disabled" | "onChange" | "onSubmit" | "suggestions" | "value"
> & {
	readonly multiline?: boolean
}

type InputActionContext = {
	readonly currentValue: string
	readonly cursorIndex: number
	readonly input: string
	readonly key: Key
	readonly multiline: boolean
	readonly suggestion?: string
}

function getSuggestion(query: string, suggestions: readonly string[]) {
	if (!query) {
		return
	}

	return suggestions.find((suggestion) => suggestion.startsWith(query) && suggestion !== query)
}

function insertAt(source: string, cursorIndex: number, value: string) {
	return {
		cursorIndex: cursorIndex + value.length,
		value: `${source.slice(0, cursorIndex)}${value}${source.slice(cursorIndex)}`
	}
}

function removeBackward(source: string, cursorIndex: number) {
	if (cursorIndex <= 0) {
		return {
			cursorIndex,
			value: source
		}
	}

	return {
		cursorIndex: cursorIndex - 1,
		value: `${source.slice(0, cursorIndex - 1)}${source.slice(cursorIndex)}`
	}
}

function removeForward(source: string, cursorIndex: number) {
	if (cursorIndex >= source.length) {
		return {
			cursorIndex,
			value: source
		}
	}

	return {
		cursorIndex,
		value: `${source.slice(0, cursorIndex)}${source.slice(cursorIndex + 1)}`
	}
}

function resolveInputAction({
	currentValue,
	cursorIndex,
	input,
	key,
	multiline,
	suggestion
}: InputActionContext) {
	if (key.return) {
		if (multiline && !key.ctrl && !key.meta) {
			return {
				kind: "change" as const,
				next: insertAt(currentValue, cursorIndex, "\n")
			}
		}

		return {
			kind: "submit" as const
		}
	}

	if (key.leftArrow) {
		return {
			cursorIndex: Math.max(cursorIndex - 1, 0),
			kind: "cursor" as const
		}
	}

	if (key.rightArrow) {
		return {
			cursorIndex: Math.min(cursorIndex + 1, currentValue.length),
			kind: "cursor" as const
		}
	}

	if (key.backspace) {
		return {
			kind: "change" as const,
			next: removeBackward(currentValue, cursorIndex)
		}
	}

	if (key.delete) {
		return {
			kind: "change" as const,
			next: removeForward(currentValue, cursorIndex)
		}
	}

	if (key.tab && suggestion) {
		return {
			kind: "change" as const,
			next: {
				cursorIndex: suggestion.length,
				value: suggestion
			}
		}
	}

	if (input && !key.ctrl && !key.meta) {
		return {
			kind: "change" as const,
			next: insertAt(currentValue, cursorIndex, input)
		}
	}

	return {
		kind: "skip" as const
	}
}

function syncControlledValue(
	value: string | undefined,
	setDraft: Dispatch<SetStateAction<string>>,
	setCursorIndex: Dispatch<SetStateAction<number>>
) {
	if (value === undefined) {
		return
	}

	setDraft(value)
	setCursorIndex((current) => Math.min(current, value.length))
}

function reportInputError(error: Parameters<typeof formatError>[0]) {
	process.stderr.write(`${formatError(error)}\n`)
}

function applyInputChange({
	action,
	onChange,
	setCursorIndex,
	setDraft,
	startTransition,
	value
}: {
	readonly action: Extract<
		ReturnType<typeof resolveInputAction>,
		{
			readonly kind: "change"
		}
	>
	readonly onChange: TextStateOptions["onChange"]
	readonly setCursorIndex: Dispatch<SetStateAction<number>>
	readonly setDraft: Dispatch<SetStateAction<string>>
	readonly startTransition: ReturnType<typeof useTransition>[1]
	readonly value: TextStateOptions["value"]
}) {
	if (value === undefined) {
		startTransition(() => {
			setDraft(action.next.value)
			setCursorIndex(action.next.cursorIndex)
		})
	} else {
		startTransition(() => {
			setCursorIndex(action.next.cursorIndex)
		})
	}

	runInputChange(onChange, action.next.value).match(
		() => undefined,
		(error) => {
			reportInputError(error)
		}
	)
}

function useTextInputBindings({
	active,
	currentValue,
	cursorIndex,
	disabled,
	multiline,
	onChange,
	onSubmit,
	setCursorIndex,
	setDraft,
	startTransition,
	suggestion,
	value
}: {
	readonly active: boolean
	readonly currentValue: string
	readonly cursorIndex: number
	readonly disabled: boolean | undefined
	readonly multiline: boolean
	readonly onChange: TextStateOptions["onChange"]
	readonly onSubmit: TextStateOptions["onSubmit"]
	readonly setCursorIndex: Dispatch<SetStateAction<number>>
	readonly setDraft: Dispatch<SetStateAction<string>>
	readonly startTransition: ReturnType<typeof useTransition>[1]
	readonly suggestion: string | undefined
	readonly value: TextStateOptions["value"]
}) {
	useInput(
		(input, key) => {
			if (!active || disabled) {
				return
			}

			const action = resolveInputAction({
				currentValue,
				cursorIndex,
				input,
				key,
				multiline,
				suggestion
			})
			if (action.kind === "skip") {
				return
			}

			if (action.kind === "submit") {
				runInputSubmit(onSubmit, currentValue).match(
					() => undefined,
					(error) => {
						reportInputError(error)
					}
				)
				return
			}

			if (action.kind === "cursor") {
				startTransition(() => {
					setCursorIndex(action.cursorIndex)
				})
				return
			}

			applyInputChange({
				action,
				onChange,
				setCursorIndex,
				setDraft,
				startTransition,
				value
			})
		},
		{
			isActive: active && !disabled
		}
	)
}

export function resolveCursorCoordinates(value: string, cursorIndex: number) {
	const beforeCursor = value.slice(0, cursorIndex)
	const lines = beforeCursor.split("\n")
	return {
		column: lines.at(-1)?.length ?? 0,
		line: Math.max(lines.length - 1, 0)
	}
}

export function useTextInputState({
	active = true,
	defaultValue,
	disabled,
	multiline = false,
	onChange,
	onSubmit,
	suggestions = [],
	value
}: TextStateOptions) {
	const initialValue = defaultValue ?? ""
	const [draft, setDraft] = useState(initialValue)
	const [cursorIndex, setCursorIndex] = useState(initialValue.length)
	const [, startTransition] = useTransition()
	const currentValue = value ?? draft
	const deferredValue = useDeferredValue(currentValue)
	const suggestion = getSuggestion(deferredValue, suggestions)

	useEffect(() => {
		syncControlledValue(value, setDraft, setCursorIndex)
	}, [
		value
	])

	useTextInputBindings({
		active,
		currentValue,
		cursorIndex,
		disabled,
		multiline,
		onChange,
		onSubmit,
		setCursorIndex,
		setDraft,
		startTransition,
		suggestion,
		value
	})

	return {
		currentValue,
		cursor: resolveCursorCoordinates(currentValue, cursorIndex),
		isActive: active && !disabled,
		suggestion
	}
}
