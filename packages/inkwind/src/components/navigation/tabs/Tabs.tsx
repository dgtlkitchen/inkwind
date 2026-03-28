import { type MutableRefObject, type ReactNode, useEffect, useId, useRef } from "react"
import { formatError } from "../../../errors/format.ts"
import { createCollectionId } from "../../../foundation/ids.ts"
import { Box } from "../../../primitives/box/Box.tsx"
import { Stack } from "../../../primitives/stack/Stack.tsx"
import { Text } from "../../../primitives/text/Text.tsx"
import { useRuntimeFocus } from "../../../runtime/focus/hooks.ts"
import { useCollectionNavigation } from "../../../runtime/keyboard/hooks.ts"
import { useFocusState, useInkwindRuntime } from "../../../runtime/provider/hooks.ts"
import { tabsListRecipe, tabsPanelRecipe } from "../../../styling/recipes/components/index.ts"
import { useRecipeStyle } from "../../../styling/recipes/index.ts"
import { splitBoxTextStyle } from "../../../styling/style/split.ts"
import { Button } from "../../actions/button/Button.tsx"
import { runTabsChange } from "./errors.ts"
import type { TabsProps } from "./types.ts"

function syncTabsCollection(
	collectionId: string,
	items: TabsProps["items"],
	runtime: ReturnType<typeof useInkwindRuntime>,
	selectedId: string | undefined
) {
	runtime.registerCollection(
		collectionId,
		items.map((item) => ({
			disabled: item.disabled,
			id: item.id,
			label: item.label
		}))
	)

	if (selectedId) {
		runtime.setSelection(collectionId, selectedId)
	}
}

function resolveTabsSelectionId(items: TabsProps["items"], selectedId: string | undefined) {
	if (items.some((item) => item.id === selectedId && !item.disabled)) {
		return selectedId
	}

	return items.find((item) => !item.disabled)?.id ?? items[0]?.id
}

function TabsList({
	collectionId,
	items,
	runtime,
	selectedId
}: {
	readonly collectionId: string
	readonly items: TabsProps["items"]
	readonly runtime: ReturnType<typeof useInkwindRuntime>
	readonly selectedId: string | undefined
}) {
	const listStyle = useRecipeStyle(tabsListRecipe).style

	return (
		<Box style={listStyle}>
			{items.map((item) => (
				<Button
					disabled={item.disabled}
					key={item.id}
					onPress={() => runtime.setSelection(collectionId, item.id)}
					selected={item.id === selectedId}
					tone={item.id === selectedId ? "accent" : "neutral"}
					variant={item.id === selectedId ? "solid" : "outline"}>
					{item.label}
				</Button>
			))}
		</Box>
	)
}

function TabsPanel({ children }: { readonly children: ReactNode }) {
	const panel = useRecipeStyle(tabsPanelRecipe, {
		state: "selected"
	})
	const { boxStyle, textStyle } = splitBoxTextStyle(panel.style)

	return (
		<Box style={boxStyle}>
			{typeof children === "string" || typeof children === "number" ? (
				<Text style={textStyle}>{children}</Text>
			) : (
				children
			)}
		</Box>
	)
}

function reportTabsError(error: Parameters<typeof formatError>[0]) {
	process.stderr.write(`${formatError(error)}\n`)
}

function notifyTabChange({
	focusSelectedId,
	hasSelectionEffectRun,
	onChange,
	previousValueRef,
	value
}: {
	readonly focusSelectedId: string | undefined
	readonly hasSelectionEffectRun: MutableRefObject<boolean>
	readonly onChange: TabsProps["onChange"]
	readonly previousValueRef: MutableRefObject<TabsProps["value"]>
	readonly value: TabsProps["value"]
}) {
	if (previousValueRef.current !== value) {
		previousValueRef.current = value
		if (focusSelectedId) {
			hasSelectionEffectRun.current = true
		}

		return
	}

	if (!hasSelectionEffectRun.current) {
		if (focusSelectedId) {
			hasSelectionEffectRun.current = true
		}

		return
	}

	if (!focusSelectedId) {
		hasSelectionEffectRun.current = true
		return
	}

	if (focusSelectedId !== value) {
		runTabsChange(onChange, focusSelectedId).match(
			() => undefined,
			(error) => {
				reportTabsError(error)
			}
		)
	}
}

/**
 * Keyboard-first tabs built on the shared runtime collection store.
 */
export function Tabs({ active = true, defaultValue, items, onChange, style, value }: TabsProps) {
	const runtime = useInkwindRuntime()
	const collectionSeed = useId()
	const collectionId = useRef(createCollectionId("tabs", collectionSeed)).current
	const hasSelectionEffectRun = useRef(false)
	const previousValueRef = useRef(value)
	const focusState = useFocusState(collectionId)
	const focus = useRuntimeFocus({
		active,
		autoFocus: active,
		collectionId,
		id: collectionId
	})
	const selectedId = resolveTabsSelectionId(items, value ?? focusState.selectedId ?? defaultValue)
	const activeItem = items.find((item) => item.id === selectedId) ?? items[0]

	useEffect(() => {
		syncTabsCollection(collectionId, items, runtime, selectedId)
	}, [
		collectionId,
		items,
		runtime,
		selectedId
	])

	useEffect(() => {
		notifyTabChange({
			focusSelectedId: focusState.selectedId,
			hasSelectionEffectRun,
			onChange,
			previousValueRef,
			value
		})
	}, [
		focusState.selectedId,
		onChange,
		value
	])

	useCollectionNavigation({
		active: active && focus.isFocused,
		collectionId,
		orientation: "horizontal"
	})

	return (
		<Stack
			style={{
				...style,
				gap: "1"
			}}>
			<TabsList
				collectionId={collectionId}
				items={items}
				runtime={runtime}
				selectedId={selectedId}
			/>
			<TabsPanel>{activeItem?.content}</TabsPanel>
		</Stack>
	)
}

export { resolveTabsSelectionId }
