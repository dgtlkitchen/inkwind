import { formatError } from "../../../errors/format.ts"
import { Box } from "../../../primitives/box/Box.tsx"
import { Stack } from "../../../primitives/stack/Stack.tsx"
import { Text } from "../../../primitives/text/Text.tsx"
import { useRuntimeFocus } from "../../../runtime/focus/hooks.ts"
import { useRuntimePress } from "../../../runtime/keyboard/hooks.ts"
import { useInkwindRuntime } from "../../../runtime/provider/hooks.ts"
import { runPopoverOpenChange } from "./errors.ts"
import { createPopoverStyle, usePopoverLayout } from "./layout.ts"
import type { PopoverProps } from "./types.ts"

function writeOverlayError(error: unknown) {
	process.stderr.write(`${formatError(error)}\n`)
}

function renderPopoverAnchor(anchor: PopoverProps["anchor"]) {
	return typeof anchor === "string" || typeof anchor === "number" ? <Text>{anchor}</Text> : anchor
}

function renderPopoverContent(children: PopoverProps["children"]) {
	return typeof children === "string" || typeof children === "number" ? (
		<Text>{children}</Text>
	) : (
		children
	)
}

function renderPopoverOverlay({
	children,
	overlayRef,
	overlayState,
	style,
	title
}: {
	readonly children: PopoverProps["children"]
	readonly overlayRef: ReturnType<typeof usePopoverLayout>["overlayRef"]
	readonly overlayState: ReturnType<typeof usePopoverLayout>["overlayState"]
	readonly style: PopoverProps["style"]
	readonly title: PopoverProps["title"]
}) {
	return (
		<Box
			ref={overlayRef}
			style={createPopoverStyle(overlayState, style)}>
			<Stack
				style={{
					gap: "1"
				}}>
				{title ? (
					<Text
						style={{
							bold: true
						}}>
						{title}
					</Text>
				) : null}
				{renderPopoverContent(children)}
			</Stack>
		</Box>
	)
}

function dismissPopover(onOpenChange: PopoverProps["onOpenChange"]) {
	runPopoverOpenChange(onOpenChange, false).match(
		() => undefined,
		(error) => {
			writeOverlayError(error)
		}
	)
}

function usePopoverDismiss(active: boolean, onOpenChange: PopoverProps["onOpenChange"]) {
	useRuntimePress({
		active,
		onIntent: (intent) => {
			if (intent === "dismiss") {
				dismissPopover(onOpenChange)
			}
		}
	})
}

function PopoverOverlay({
	children,
	onOpenChange,
	overlayId,
	overlayRef,
	overlayState,
	style,
	title
}: {
	readonly children: PopoverProps["children"]
	readonly onOpenChange: PopoverProps["onOpenChange"]
	readonly overlayId: ReturnType<typeof usePopoverLayout>["overlayId"]
	readonly overlayRef: ReturnType<typeof usePopoverLayout>["overlayRef"]
	readonly overlayState: ReturnType<typeof usePopoverLayout>["overlayState"]
	readonly style: PopoverProps["style"]
	readonly title: PopoverProps["title"]
}) {
	const focus = useRuntimeFocus({
		active: true,
		autoFocus: true,
		id: overlayId
	})

	usePopoverDismiss(focus.isFocused, onOpenChange)

	return renderPopoverOverlay({
		children,
		overlayRef,
		overlayState,
		style,
		title
	})
}

/**
 * Anchored popover resolved through runtime geometry and placement stores.
 */
function Popover({
	align = "center",
	anchor,
	anchorId: anchorIdProp,
	anchorRect,
	anchorStyle,
	children,
	collision = "flip-clamp",
	gap,
	onOpenChange,
	open,
	overlayId: overlayIdProp,
	placement,
	side = "bottom",
	style,
	title
}: PopoverProps) {
	const runtime = useInkwindRuntime()
	const { anchorRef, overlayId, overlayRef, overlayState } = usePopoverLayout({
		align,
		anchor,
		anchorId: anchorIdProp,
		anchorRect,
		children,
		collision,
		gap,
		open,
		overlayId: overlayIdProp,
		placement,
		runtime,
		side,
		title
	})

	return (
		<>
			{anchor ? (
				<Box
					ref={anchorRef}
					style={anchorStyle}>
					{renderPopoverAnchor(anchor)}
				</Box>
			) : null}
			{open ? (
				<PopoverOverlay
					children={children}
					onOpenChange={onOpenChange}
					overlayId={overlayId}
					overlayRef={overlayRef}
					overlayState={overlayState}
					style={style}
					title={title}
				/>
			) : null}
		</>
	)
}

export { dismissPopover, Popover, renderPopoverContent }
