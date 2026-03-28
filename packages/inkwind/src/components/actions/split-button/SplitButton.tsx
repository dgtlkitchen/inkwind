import { useInput } from "ink"
import type { Dispatch, SetStateAction } from "react"
import { useEffect, useState, useTransition } from "react"
import { formatError } from "../../../errors/format.ts"
import { Flex } from "../../../primitives/flex/Flex.tsx"
import { Text } from "../../../primitives/text/Text.tsx"
import { Button } from "../button/Button.tsx"
import { runSplitButtonAction, runSplitButtonChange } from "./errors.ts"
import type { SplitButtonAction, SplitButtonProps } from "./types.ts"

type Segment = "action" | "picker"

function resolveSplitActionId(
	actions: SplitButtonProps["actions"],
	selectedId: string | undefined
) {
	if (actions.some((action) => action.id === selectedId && !action.disabled)) {
		return selectedId
	}

	return actions.find((action) => !action.disabled)?.id ?? actions[0]?.id
}

function toggleSegment(
	startTransition: ReturnType<typeof useTransition>[1],
	setSegment: Dispatch<SetStateAction<Segment>>
) {
	startTransition(() => {
		setSegment((current) => (current === "action" ? "picker" : "action"))
	})
}

function resolveInputDelta(key: { readonly downArrow?: boolean; readonly upArrow?: boolean }) {
	if (key.upArrow) {
		return -1
	}

	if (key.downArrow) {
		return 1
	}

	return 0
}

function resolveNextAction(
	actions: SplitButtonProps["actions"],
	selectedIndex: number,
	delta: number
) {
	const actionCount = Math.max(actions.length, 1)
	return actions.at((selectedIndex + delta + actions.length) % actionCount)
}

function reportSplitButtonError(error: Parameters<typeof formatError>[0]) {
	process.stderr.write(`${formatError(error)}\n`)
}

function submitSplitButtonAction(
	onAction: SplitButtonProps["onAction"],
	selectedAction: SplitButtonAction | undefined
) {
	if (!selectedAction) {
		return
	}

	runSplitButtonAction(onAction, selectedAction.id).match(
		() => undefined,
		(error) => {
			reportSplitButtonError(error)
		}
	)
}

function commitActionChange({
	nextActionId,
	onChange,
	setInternalActionId,
	startTransition,
	value
}: {
	readonly nextActionId: string
	readonly onChange: SplitButtonProps["onChange"]
	readonly setInternalActionId: Dispatch<SetStateAction<string | undefined>>
	readonly startTransition: ReturnType<typeof useTransition>[1]
	readonly value: SplitButtonProps["value"]
}) {
	if (value === undefined) {
		runSplitButtonChange(onChange, nextActionId).match(
			() => {
				startTransition(() => {
					setInternalActionId(nextActionId)
				})
			},
			(error) => {
				reportSplitButtonError(error)
			}
		)
		return
	}

	runSplitButtonChange(onChange, nextActionId).match(
		() => undefined,
		(error) => {
			reportSplitButtonError(error)
		}
	)
}

function useSelectedAction(
	actions: SplitButtonProps["actions"],
	defaultActionId: string | undefined,
	internalActionId: string | undefined,
	value: string | undefined
) {
	const selectedActionId = resolveSplitActionId(
		actions,
		value ?? internalActionId ?? defaultActionId
	)
	const selectedAction = actions.find((action) => action.id === selectedActionId) ?? actions[0]
	const selectedIndex = Math.max(
		actions.findIndex((action) => action.id === selectedAction?.id),
		0
	)

	return {
		selectedAction,
		selectedIndex
	}
}

function useSplitButtonInput({
	active,
	actions,
	onChange,
	selectedIndex,
	segment,
	setInternalActionId,
	setSegment,
	startTransition,
	value
}: {
	readonly active: boolean
	readonly actions: SplitButtonProps["actions"]
	readonly onChange: SplitButtonProps["onChange"]
	readonly selectedIndex: number
	readonly segment: Segment
	readonly setInternalActionId: Dispatch<SetStateAction<string | undefined>>
	readonly setSegment: Dispatch<SetStateAction<Segment>>
	readonly startTransition: ReturnType<typeof useTransition>[1]
	readonly value: SplitButtonProps["value"]
}) {
	useInput(
		(_, key) => {
			if (!active) {
				return
			}

			if (key.leftArrow || key.rightArrow) {
				toggleSegment(startTransition, setSegment)
				return
			}

			if (segment !== "picker") {
				return
			}

			const delta = resolveInputDelta(key)
			if (delta === 0) {
				return
			}

			const nextAction = resolveNextAction(actions, selectedIndex, delta)
			if (!(nextAction && !nextAction.disabled)) {
				return
			}

			commitActionChange({
				nextActionId: nextAction.id,
				onChange,
				setInternalActionId,
				startTransition,
				value
			})
		},
		{
			isActive: active
		}
	)
}

function SplitButtonPicker({
	onPress,
	selected,
	selectedAction
}: {
	readonly onPress: () => void
	readonly selected: boolean
	readonly selectedAction: SplitButtonAction | undefined
}) {
	return (
		<Button
			onPress={onPress}
			selected={selected}
			tone={selectedAction?.tone ?? "neutral"}
			variant="outline">
			<Flex
				style={{
					gap: "1"
				}}>
				<Text>{selectedAction?.label ?? "Action"}</Text>
				<Text>▾</Text>
			</Flex>
		</Button>
	)
}

export function SplitButton({
	active = true,
	actions,
	defaultActionId,
	label = "Run",
	onAction,
	onChange,
	style,
	value
}: SplitButtonProps) {
	const [internalActionId, setInternalActionId] = useState(defaultActionId)
	const [segment, setSegment] = useState<Segment>("action")
	const [, startTransition] = useTransition()
	const { selectedAction, selectedIndex } = useSelectedAction(
		actions,
		defaultActionId,
		internalActionId,
		value
	)

	useEffect(() => {
		if (value !== undefined) {
			setInternalActionId(value)
		}
	}, [
		value
	])

	useSplitButtonInput({
		actions,
		active,
		onChange,
		segment,
		selectedIndex,
		setInternalActionId,
		setSegment,
		startTransition,
		value
	})

	return (
		<Flex
			style={{
				...style,
				gap: "1"
			}}>
			<Button
				onPress={() => {
					submitSplitButtonAction(onAction, selectedAction)
				}}
				selected={segment === "action"}
				tone={selectedAction?.tone ?? "accent"}>
				{label}
			</Button>
			<SplitButtonPicker
				onPress={() => {
					submitSplitButtonAction(onAction, selectedAction)
				}}
				selected={segment === "picker"}
				selectedAction={selectedAction}
			/>
		</Flex>
	)
}

export { commitActionChange }
