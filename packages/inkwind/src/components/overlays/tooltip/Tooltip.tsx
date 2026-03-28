import type { Result } from "neverthrow"
import { useCallback, useId, useLayoutEffect, useRef } from "react"
import { formatError } from "../../../errors/format.ts"
import { createComponentId } from "../../../foundation/ids.ts"
import { Box } from "../../../primitives/box/Box.tsx"
import { Text } from "../../../primitives/text/Text.tsx"
import { useMeasuredRect } from "../../../runtime/geometry/hooks.ts"
import { useInkwindRuntime, useOverlayState } from "../../../runtime/provider/hooks.ts"
import type { AnchorId, OverlayId, PlacementRequest } from "../../../runtime/types.ts"
import type { BoxStyle } from "../../../styling/types/index.ts"
import type { TooltipProps } from "./types.ts"

const DEFAULT_TOOLTIP_POSITION = {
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

function createTooltipRequest(
	props: Pick<TooltipProps, "align" | "collision" | "gap" | "placement" | "side">,
	anchorId: AnchorId | undefined,
	overlayId: OverlayId
): PlacementRequest {
	return {
		align: props.align,
		anchorId,
		collision: props.collision,
		gap: props.gap,
		overlayId,
		placement: props.placement,
		side: props.side
	}
}

function useTooltipRefs({
	anchor,
	anchorId,
	anchorRect,
	open,
	overlayId,
	request,
	runtime,
	triggerDeps
}: {
	readonly anchor: TooltipProps["anchor"]
	readonly anchorId: AnchorId
	readonly anchorRect: TooltipProps["anchorRect"]
	readonly open: boolean
	readonly overlayId: OverlayId
	readonly request: PlacementRequest
	readonly runtime: ReturnType<typeof useInkwindRuntime>
	readonly triggerDeps: readonly unknown[]
}) {
	const anchorRef = useMeasuredRect({
		deps: [
			anchor
		],
		disabled: !anchor,
		onMeasure: useCallback(
			(rect) => {
				reportResult(runtime.services.geometry.registerAnchor(anchorId, rect))
			},
			[
				anchorId,
				runtime
			]
		)
	})
	const overlayRef = useMeasuredRect({
		deps: triggerDeps,
		disabled: !open,
		onMeasure: useCallback(
			(rect) => {
				reportResult(runtime.services.overlays.registerOverlay(overlayId, rect, request))
			},
			[
				overlayId,
				request,
				runtime
			]
		)
	})

	useLayoutEffect(() => {
		reportResult(runtime.services.overlays.setOpen(overlayId, open))
	}, [
		open,
		overlayId,
		runtime
	])

	useLayoutEffect(() => {
		if (anchorRect) {
			reportResult(runtime.services.geometry.registerAnchor(anchorId, anchorRect))
		}
	}, [
		anchorId,
		anchorRect,
		runtime
	])

	return {
		anchorRef,
		overlayRef
	}
}

function renderTooltipAnchor(anchor: TooltipProps["anchor"]) {
	return typeof anchor === "string" || typeof anchor === "number" ? <Text>{anchor}</Text> : anchor
}

function renderTooltipContent(content: TooltipProps["content"]) {
	return typeof content === "string" || typeof content === "number" ? (
		<Text
			style={{
				color: "canvas"
			}}>
			{content}
		</Text>
	) : (
		content
	)
}

function createTooltipStyle(
	placement: ReturnType<typeof useOverlayState>,
	style: TooltipProps["style"]
): BoxStyle {
	return {
		...style,
		background: "surface",
		border: {
			color: "border",
			style: "single"
		},
		left: placement.placement?.x ?? DEFAULT_TOOLTIP_POSITION.x,
		paddingX: "1",
		position: "absolute" as const,
		top: placement.placement?.y ?? DEFAULT_TOOLTIP_POSITION.y
	}
}

/**
 * Focus-driven tooltip resolved through the shared placement runtime.
 */
function Tooltip({
	align = "center",
	anchor,
	anchorId: anchorIdProp,
	anchorRect,
	anchorStyle,
	collision = "flip-clamp",
	content,
	gap,
	open,
	overlayId: overlayIdProp,
	placement,
	side = "top",
	style
}: TooltipProps) {
	const runtime = useInkwindRuntime()
	const seed = useId()
	const anchorId = useRef(anchorIdProp ?? createComponentId("tooltip-anchor", seed)).current
	const overlayId = useRef(overlayIdProp ?? createComponentId("tooltip", seed)).current
	const overlayState = useOverlayState(overlayId)
	const request = createTooltipRequest(
		{
			align,
			collision,
			gap,
			placement,
			side
		},
		anchor || anchorRect || anchorIdProp ? anchorId : undefined,
		overlayId
	)
	const { anchorRef, overlayRef } = useTooltipRefs({
		anchor,
		anchorId,
		anchorRect,
		open,
		overlayId,
		request,
		runtime,
		triggerDeps: [
			align,
			collision,
			content,
			gap,
			open,
			placement,
			side
		]
	})

	return (
		<>
			{anchor ? (
				<Box
					ref={anchorRef}
					style={anchorStyle}>
					{renderTooltipAnchor(anchor)}
				</Box>
			) : null}
			{open ? (
				<Box
					ref={overlayRef}
					style={createTooltipStyle(overlayState, style)}>
					{renderTooltipContent(content)}
				</Box>
			) : null}
		</>
	)
}

export { renderTooltipContent, Tooltip }
