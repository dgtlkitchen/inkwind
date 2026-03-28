import type { Result } from "neverthrow"
import { useCallback, useId, useLayoutEffect, useRef } from "react"
import { formatError } from "../../../errors/format.ts"
import { createComponentId } from "../../../foundation/ids.ts"
import { useMeasuredRect } from "../../../runtime/geometry/hooks.ts"
import { type useInkwindRuntime, useOverlayState } from "../../../runtime/provider/hooks.ts"
import type { AnchorId, OverlayId, PlacementRequest } from "../../../runtime/types.ts"
import type { BoxStyle } from "../../../styling/types/index.ts"
import type { PopoverProps } from "./types.ts"

const DEFAULT_POPOVER_POSITION = {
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

function createPopoverRequest(
	props: Pick<PopoverProps, "align" | "collision" | "gap" | "placement" | "side">,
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

function syncPopoverOverlay(
	overlayId: OverlayId,
	request: PlacementRequest,
	runtime: ReturnType<typeof useInkwindRuntime>
) {
	reportResult(
		runtime.services.overlays.registerOverlay(
			overlayId,
			{
				height: 0,
				width: 0,
				x: 0,
				y: 0
			},
			request
		)
	)
}

function usePopoverRefs({
	anchor,
	anchorId,
	anchorRect,
	open,
	overlayId,
	request,
	runtime,
	triggerDeps
}: {
	readonly anchor: PopoverProps["anchor"]
	readonly anchorId: AnchorId
	readonly anchorRect: PopoverProps["anchorRect"]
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
		syncPopoverOverlay(overlayId, request, runtime)
		reportResult(runtime.services.overlays.setOpen(overlayId, open))
	}, [
		open,
		overlayId,
		request,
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

function createPopoverStyle(
	placement: ReturnType<typeof useOverlayState>,
	style: PopoverProps["style"]
): BoxStyle {
	return {
		...style,
		background: "surfaceRaised",
		border: {
			color: "border",
			style: "single"
		},
		left: placement.placement?.x ?? DEFAULT_POPOVER_POSITION.x,
		paddingX: "1",
		paddingY: "1",
		position: "absolute",
		top: placement.placement?.y ?? DEFAULT_POPOVER_POSITION.y
	}
}

function usePopoverLayout({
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
}: Pick<
	PopoverProps,
	| "align"
	| "anchor"
	| "anchorId"
	| "anchorRect"
	| "children"
	| "collision"
	| "gap"
	| "open"
	| "overlayId"
	| "placement"
	| "side"
	| "title"
> & {
	readonly runtime: ReturnType<typeof useInkwindRuntime>
}) {
	const seed = useId()
	const resolvedAnchorId = useRef(anchorIdProp ?? createComponentId("popover-anchor", seed)).current
	const resolvedOverlayId = useRef(overlayIdProp ?? createComponentId("popover", seed)).current
	const overlayState = useOverlayState(resolvedOverlayId)
	const request = createPopoverRequest(
		{
			align,
			collision,
			gap,
			placement,
			side
		},
		anchor || anchorRect || anchorIdProp ? resolvedAnchorId : undefined,
		resolvedOverlayId
	)
	const refs = usePopoverRefs({
		anchor,
		anchorId: resolvedAnchorId,
		anchorRect,
		open,
		overlayId: resolvedOverlayId,
		request,
		runtime,
		triggerDeps: [
			align,
			children,
			collision,
			gap,
			open,
			placement,
			side,
			title
		]
	})

	return {
		overlayId: resolvedOverlayId,
		overlayState,
		...refs
	}
}

export { createPopoverStyle, usePopoverLayout }
