import { useInput } from "ink"
import { formatError } from "../../../errors/format.ts"
import { Flex } from "../../../primitives/flex/Flex.tsx"
import { Text } from "../../../primitives/text/Text.tsx"
import { useQueuedToggleState } from "../shared/toggle.ts"
import { runSwitchToggle } from "./errors.ts"
import type { SwitchProps } from "./types.ts"

function resolveSwitchColor(checked: boolean, disabled: boolean | undefined) {
	if (disabled) {
		return "textMuted"
	}

	if (checked) {
		return "success"
	}

	return "textMuted"
}

function renderSwitchLabel(children: SwitchProps["children"], disabled: boolean | undefined) {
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

function reportSwitchError(error: Parameters<typeof formatError>[0]) {
	process.stderr.write(`${formatError(error)}\n`)
}

function toggleSwitch({
	checked,
	nextValue,
	onFailure,
	onSuccess,
	onToggle,
	setInternalChecked
}: {
	readonly checked: SwitchProps["checked"]
	readonly nextValue: boolean
	readonly onFailure?: () => void
	readonly onSuccess?: () => void
	readonly onToggle: SwitchProps["onToggle"]
	readonly setInternalChecked: (checked: boolean) => void
}) {
	runSwitchToggle(onToggle, nextValue).match(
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
			reportSwitchError(error)
		}
	)
}

/**
 * Compact boolean control rendered as a terminal switch.
 */
export function Switch({
	active = true,
	checked,
	children,
	defaultChecked,
	disabled,
	onToggle
}: SwitchProps) {
	const toggleState = useQueuedToggleState(checked, defaultChecked)

	useInput(
		(input, key) => {
			if (!active || disabled) {
				return
			}

			if (!key.return && input !== " ") {
				return
			}

			const nextValue = !toggleState.pendingCheckedRef.current
			const toggleId = toggleState.queueToggle(nextValue)
			toggleSwitch({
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
					color: resolveSwitchColor(toggleState.currentChecked, disabled)
				}}>
				{toggleState.currentChecked ? "[ ON ]" : "[ OFF ]"}
			</Text>
			{children !== undefined && children !== null ? renderSwitchLabel(children, disabled) : null}
		</Flex>
	)
}

export { toggleSwitch }
