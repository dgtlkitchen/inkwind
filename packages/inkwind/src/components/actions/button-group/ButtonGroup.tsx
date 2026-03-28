import { useInput } from "ink"
import { useEffect, useId, useRef } from "react"
import { formatError } from "../../../errors/format.ts"
import { createCollectionId } from "../../../foundation/ids.ts"
import { Flex } from "../../../primitives/flex/Flex.tsx"
import { useFocusState, useInkwindRuntime } from "../../../runtime/provider/hooks.ts"
import {
	handleHorizontalNavigation,
	resolveCollectionSelectionId,
	syncCollection
} from "../../shared/collections.ts"
import { Button } from "../button/Button.tsx"
import { runButtonGroupChange, runButtonGroupPress } from "./errors.ts"
import type { ButtonGroupProps } from "./types.ts"

function resolveItems(items: ButtonGroupProps["items"]) {
	return items.map((item) => ({
		disabled: item.disabled,
		id: item.id,
		label: item.label
	}))
}

function reportButtonGroupError(error: Parameters<typeof formatError>[0]) {
	process.stderr.write(`${formatError(error)}\n`)
}

function notifyButtonGroupChange(id: string | undefined, onChange: ButtonGroupProps["onChange"]) {
	runButtonGroupChange(onChange, id).match(
		() => undefined,
		(error) => {
			reportButtonGroupError(error)
		}
	)
}

function submitButtonGroupPress(id: string, onPress: ButtonGroupProps["onPress"]) {
	runButtonGroupPress(onPress, id).match(
		() => undefined,
		(error) => {
			reportButtonGroupError(error)
		}
	)
}

/**
 * Keyboard-first row of actions with shared ordered selection.
 */
export function ButtonGroup({
	active = true,
	defaultValue,
	items,
	onChange,
	onPress,
	style,
	value
}: ButtonGroupProps) {
	const runtime = useInkwindRuntime()
	const collectionId = useRef(createCollectionId("button-group", useId())).current
	const focusState = useFocusState(collectionId)
	const selectedId = resolveCollectionSelectionId(
		items,
		value ?? focusState.selectedId ?? defaultValue
	)
	const hasSelectionEffectRun = useRef(false)

	useEffect(() => {
		syncCollection(runtime, collectionId, resolveItems(items), selectedId)
	}, [
		collectionId,
		items,
		runtime,
		selectedId
	])

	useEffect(() => {
		if (!hasSelectionEffectRun.current) {
			if (focusState.selectedId) {
				hasSelectionEffectRun.current = true
			}

			return
		}

		notifyButtonGroupChange(focusState.selectedId, onChange)
	}, [
		focusState.selectedId,
		onChange
	])

	useInput((_, key) => handleHorizontalNavigation(active, collectionId, key, runtime), {
		isActive: active
	})

	return (
		<Flex
			style={{
				...style,
				gap: "1"
			}}>
			{items.map((item) => (
				<Button
					description={item.description}
					disabled={item.disabled}
					key={item.id}
					onPress={() => submitButtonGroupPress(item.id, onPress)}
					selected={item.id === selectedId}
					tone={item.tone}
					variant={item.variant ?? (item.id === selectedId ? "solid" : "outline")}>
					{item.label}
				</Button>
			))}
		</Flex>
	)
}

export { notifyButtonGroupChange }
