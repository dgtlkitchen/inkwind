import { useInput } from "ink"
import { formatError } from "../../../errors/format.ts"
import { Flex } from "../../../primitives/flex/Flex.tsx"
import { Text } from "../../../primitives/text/Text.tsx"
import { useQueuedToggleState } from "../shared/toggle.ts"
import { runCheckboxToggle } from "./errors.ts"
import type { CheckboxProps } from "./types.ts"

type CheckboxInputHandler = Parameters<typeof useInput>[0]
export type CheckboxInputKey = Parameters<CheckboxInputHandler>[1]

const resolveIndicatorColor = (active: boolean, disabled: boolean | undefined) => {
	if (disabled) {
		return "textMuted"
	}

	if (active) {
		return "focus"
	}

	return "text"
}

const renderCheckboxLabel = (
	children: CheckboxProps["children"],
	disabled: boolean | undefined
) => {
	if (typeof children === "string" || typeof children === "number") {
		return (
			<Text
				style={{
					color: disabled ? "textMuted" : "text"
				}}>
				{children}
			</Text>
		)
	}

	return children
}

const reportCheckboxError = (error: Parameters<typeof formatError>[0]) => {
	process.stderr.write(`${formatError(error)}\n`)
}

export const shouldToggleCheckboxInput = ({
	active,
	disabled,
	input,
	key
}: {
	readonly active: boolean
	readonly disabled: boolean | undefined
	readonly input: string
	readonly key: CheckboxInputKey
}) => {
	if (!active || disabled) {
		return false
	}

	return key.return || input === " "
}

export const toggleCheckbox = ({
	checked,
	nextValue,
	onFailure,
	onSuccess,
	onToggle,
	setInternalChecked
}: {
	readonly checked: CheckboxProps["checked"]
	readonly nextValue: boolean
	readonly onFailure?: () => void
	readonly onSuccess?: () => void
	readonly onToggle: CheckboxProps["onToggle"]
	readonly setInternalChecked: (checked: boolean) => void
}) => {
	runCheckboxToggle(onToggle, nextValue).match(
		() => {
			if (checked === undefined) {
				if (onSuccess) {
					onSuccess()
					return
				}

				setInternalChecked(nextValue)
			}
		},
		(error) => {
			onFailure?.()
			reportCheckboxError(error)
		}
	)
}

/**
 * Terminal-first checkbox with shared `Space` and `Enter` toggle behavior.
 */
export const Checkbox = ({
	active = true,
	checked,
	children,
	defaultChecked,
	disabled,
	onToggle
}: CheckboxProps) => {
	const toggleState = useQueuedToggleState(checked, defaultChecked)

	useInput(
		(input, key) => {
			if (
				!shouldToggleCheckboxInput({
					active,
					disabled,
					input,
					key
				})
			) {
				return
			}

			const nextValue = !toggleState.pendingCheckedRef.current
			const toggleId = toggleState.queueToggle(nextValue)
			toggleCheckbox({
				checked,
				nextValue,
				onFailure: () => toggleState.settleToggleFailure(toggleId),
				onSuccess: () => toggleState.settleToggleSuccess(toggleId, nextValue),
				onToggle,
				setInternalChecked: () => undefined
			})
		},
		{
			isActive: active && !disabled
		}
	)

	return (
		<Flex
			style={{
				gap: "1"
			}}>
			<Text
				style={{
					color: resolveIndicatorColor(active, disabled)
				}}>
				{toggleState.currentChecked ? "[x]" : "[ ]"}
			</Text>
			{children !== undefined && children !== null ? renderCheckboxLabel(children, disabled) : null}
		</Flex>
	)
}
