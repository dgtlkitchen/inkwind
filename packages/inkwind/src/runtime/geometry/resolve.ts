import { err, ok } from "neverthrow"
import type { InkwindTheme } from "../../tokens/types.ts"
import { createRuntimeError } from "../errors.ts"
import type { GeometryState, PlacementRequest, PlacementResult, RuntimeResult } from "../types.ts"
import {
	clampPlacement,
	isViewportPlacement,
	resolveAnchoredPosition,
	resolveCollisionSide,
	resolvePlacementParts,
	resolveViewportPlacement
} from "./placement.ts"

function resolveGap(theme: InkwindTheme, gap: PlacementRequest["gap"]) {
	if (typeof gap === "number") {
		return gap
	}

	if (!gap) {
		return theme.placement.anchorGap
	}

	return theme.placement[gap]
}

function createMissingOverlayError(overlayId: PlacementRequest["overlayId"]) {
	return err(
		createRuntimeError(
			"runtime_missing_overlay",
			"Overlay geometry is required before placement.",
			{
				overlayId
			}
		)
	)
}

function createMissingAnchorError(
	anchorId: PlacementRequest["anchorId"],
	overlayId: string | undefined
) {
	return err(
		createRuntimeError("runtime_missing_anchor", "Anchor geometry is required before placement.", {
			anchorId,
			overlayId
		})
	)
}

type RawPositionOptions = {
	readonly collision: NonNullable<PlacementRequest["collision"]>
	readonly gap: number
	readonly geometry: GeometryState
	readonly overlay: GeometryState["viewport"]
	readonly parts: ReturnType<typeof resolvePlacementParts>
	readonly request: PlacementRequest
}

type FinalizePositionOptions = {
	readonly collision: NonNullable<PlacementRequest["collision"]>
	readonly geometry: GeometryState
	readonly offset: number
	readonly overlay: GeometryState["viewport"]
	readonly position: Pick<PlacementResult, "x" | "y">
}

function resolveRawPosition({
	collision,
	gap,
	geometry,
	overlay,
	parts,
	request
}: RawPositionOptions) {
	const anchor = request.anchorId ? geometry.anchors[request.anchorId] : undefined
	if (request.anchorId && !anchor) {
		return createMissingAnchorError(request.anchorId, request.overlayId)
	}

	if (!anchor || isViewportPlacement(request, parts.placement)) {
		return ok({
			position: resolveViewportPlacement(geometry.viewport, overlay, parts.placement),
			side: parts.side
		})
	}

	const side = resolveCollisionSide({
		anchor,
		collision,
		gap,
		overlay,
		side: parts.side,
		viewport: geometry.viewport
	})
	return ok({
		position: resolveAnchoredPosition({
			align: parts.align,
			anchor,
			gap,
			overlay,
			side
		}),
		side
	})
}

function finalizePosition({
	collision,
	geometry,
	offset,
	overlay,
	position
}: FinalizePositionOptions) {
	const positioned = {
		x: position.x + offset,
		y: position.y + offset
	}
	const finalPosition =
		collision === "clamp" || collision === "flip-clamp"
			? clampPlacement(geometry.viewport, overlay, positioned)
			: positioned

	return {
		clamped: finalPosition.x !== positioned.x || finalPosition.y !== positioned.y,
		finalPosition
	}
}

/**
 * Resolves overlay placement from runtime geometry snapshots.
 */
export function resolvePlacement(
	theme: InkwindTheme,
	geometry: GeometryState,
	request: PlacementRequest
): RuntimeResult<PlacementResult> {
	const overlayId = request.overlayId
	const overlay = overlayId ? geometry.overlays[overlayId] : undefined
	if (!overlay) {
		return createMissingOverlayError(overlayId)
	}

	const collision = request.collision ?? "flip-clamp"
	const parts = resolvePlacementParts(request)
	const raw = resolveRawPosition({
		collision,
		gap: resolveGap(theme, request.gap),
		geometry,
		overlay,
		parts,
		request
	})
	if (raw.isErr()) {
		return raw
	}

	const { clamped, finalPosition } = finalizePosition({
		collision,
		geometry,
		offset: request.offset ?? 0,
		overlay,
		position: raw.value.position
	})

	return ok({
		align: parts.align,
		clamped,
		placement: parts.placement,
		side: raw.value.side,
		x: finalPosition.x,
		y: finalPosition.y
	})
}
