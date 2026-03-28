import type { Result } from "neverthrow"
import { useCallback, useId, useLayoutEffect, useRef } from "react"
import { formatError } from "../../../errors/format.ts"
import { createComponentId } from "../../../foundation/ids.ts"
import { Box } from "../../../primitives/box/Box.tsx"
import { Stack } from "../../../primitives/stack/Stack.tsx"
import { Text } from "../../../primitives/text/Text.tsx"
import { useRuntimeFocus } from "../../../runtime/focus/hooks.ts"
import { useMeasuredRect } from "../../../runtime/geometry/hooks.ts"
import { useRuntimePress } from "../../../runtime/keyboard/hooks.ts"
import { useInkwindRuntime, useOverlayState } from "../../../runtime/provider/hooks.ts"
import type { OverlayId } from "../../../runtime/types.ts"
import { dialogCardRecipe } from "../../../styling/recipes/components/index.ts"
import { useRecipeStyle } from "../../../styling/recipes/index.ts"
import { splitBoxTextStyle } from "../../../styling/style/split.ts"
import type { TextStyle } from "../../../styling/types/index.ts"
import { runDialogOpenChange } from "./errors.ts"
import type { DialogProps } from "./types.ts"

const DEFAULT_DIALOG_POSITION = {
	x: 0,
	y: 0
} as const

function writeOverlayError(error: unknown) {
	process.stderr.write(`${formatError(error)}\n`)
}

function reportResult(result: Result<unknown, unknown>) {
	if (result.isErr()) {
		writeOverlayError(result.error)
	}
}

function syncDialogOverlay(
	height: number,
	overlayId: OverlayId,
	runtime: ReturnType<typeof useInkwindRuntime>,
	width: number
) {
	reportResult(
		runtime.services.overlays.registerOverlay(
			overlayId,
			{
				height,
				width,
				x: 0,
				y: 0
			},
			{
				overlayId,
				placement: "center"
			}
		)
	)
}

function useDialogOverlayRef({
	children,
	description,
	overlayId,
	runtime,
	size
}: {
	readonly children: DialogProps["children"]
	readonly description: DialogProps["description"]
	readonly overlayId: OverlayId
	readonly runtime: ReturnType<typeof useInkwindRuntime>
	readonly size: {
		readonly height: number
		readonly title: DialogProps["title"]
		readonly width: number
	}
}) {
	const overlayRef = useMeasuredRect({
		deps: [
			children,
			description,
			size.height,
			size.title,
			size.width
		],
		disabled: false,
		onMeasure: useCallback(
			(rect) => {
				reportResult(
					runtime.services.overlays.registerOverlay(overlayId, rect, {
						overlayId,
						placement: "center"
					})
				)
			},
			[
				overlayId,
				runtime
			]
		)
	})

	useLayoutEffect(() => {
		syncDialogOverlay(size.height, overlayId, runtime, size.width)
	}, [
		overlayId,
		runtime,
		size.height,
		size.width
	])

	return overlayRef
}

function createDialogStyles({
	height,
	placement,
	recipeStyle,
	style,
	width
}: {
	readonly height: number
	readonly placement: ReturnType<typeof useOverlayState>
	readonly recipeStyle: DialogProps["style"]
	readonly style: DialogProps["style"]
	readonly width: number
}) {
	return splitBoxTextStyle({
		...recipeStyle,
		...style,
		height,
		left: placement.placement?.x ?? DEFAULT_DIALOG_POSITION.x,
		position: "absolute",
		top: placement.placement?.y ?? DEFAULT_DIALOG_POSITION.y,
		width
	})
}

function renderDialogContent(children: DialogProps["children"], style?: TextStyle) {
	return typeof children === "string" || typeof children === "number" ? (
		<Text style={style}>{children}</Text>
	) : (
		children
	)
}

function renderDialogDescription(description: DialogProps["description"], style: TextStyle) {
	return description ? (
		<Text
			style={{
				...style,
				color: "textMuted"
			}}>
			{description}
		</Text>
	) : null
}

function dismissDialog(onOpenChange: DialogProps["onOpenChange"]) {
	runDialogOpenChange(onOpenChange, false).match(
		() => undefined,
		(error) => {
			writeOverlayError(error)
		}
	)
}

function useDialogDismiss(active: boolean, onOpenChange: DialogProps["onOpenChange"]) {
	useRuntimePress({
		active,
		onIntent: (intent) => {
			if (intent === "dismiss") {
				dismissDialog(onOpenChange)
			}
		}
	})
}

function DialogOverlay({
	active,
	children,
	description,
	height,
	onOpenChange,
	overlayId,
	runtime,
	style,
	title,
	width
}: {
	readonly active: boolean
	readonly children: DialogProps["children"]
	readonly description: DialogProps["description"]
	readonly height: number
	readonly onOpenChange: DialogProps["onOpenChange"]
	readonly overlayId: OverlayId
	readonly runtime: ReturnType<typeof useInkwindRuntime>
	readonly style: DialogProps["style"]
	readonly title: DialogProps["title"]
	readonly width: number
}) {
	const overlayState = useOverlayState(overlayId)
	const focus = useRuntimeFocus({
		active,
		autoFocus: active,
		id: overlayId
	})
	const overlayRef = useDialogOverlayRef({
		children,
		description,
		overlayId,
		runtime,
		size: {
			height,
			title,
			width
		}
	})

	useDialogDismiss(active && focus.isFocused, onOpenChange)

	const recipe = useRecipeStyle(dialogCardRecipe, {
		tone: "modal"
	})
	const { boxStyle, textStyle } = createDialogStyles({
		height,
		placement: overlayState,
		recipeStyle: recipe.style,
		style,
		width
	})

	return (
		<Box
			ref={overlayRef}
			style={boxStyle}>
			<Stack
				style={{
					gap: "1"
				}}>
				<Text
					style={{
						...textStyle,
						bold: true
					}}>
					{title}
				</Text>
				{renderDialogDescription(description, textStyle)}
				{renderDialogContent(children, textStyle)}
			</Stack>
		</Box>
	)
}

/**
 * Centered modal dialog backed by the shared overlay placement runtime.
 */
function Dialog({
	active = true,
	children,
	description,
	height = 8,
	onOpenChange,
	open,
	overlayId: overlayIdProp,
	style,
	title,
	width = 48
}: DialogProps) {
	const runtime = useInkwindRuntime()
	const overlaySeed = useId()
	const overlayId = useRef(overlayIdProp ?? createComponentId("dialog", overlaySeed)).current

	useLayoutEffect(() => {
		reportResult(runtime.services.overlays.setOpen(overlayId, open))
	}, [
		open,
		overlayId,
		runtime
	])

	if (!open) {
		return null
	}

	return (
		<DialogOverlay
			active={active}
			children={children}
			description={description}
			height={height}
			onOpenChange={onOpenChange}
			overlayId={overlayId}
			runtime={runtime}
			style={style}
			title={title}
			width={width}
		/>
	)
}

export { Dialog, dismissDialog, renderDialogContent }
