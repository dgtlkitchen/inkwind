import type {
	Placement,
	PlacementAlign,
	PlacementCollision,
	PlacementRequest,
	PlacementResult,
	PlacementSide,
	Rect
} from "../types.ts"

type CollisionInput = {
	readonly anchor: Rect
	readonly collision: PlacementCollision
	readonly gap: number
	readonly overlay: Rect
	readonly side: PlacementSide
	readonly viewport: Rect
}

type AnchoredPositionInput = {
	readonly align: PlacementAlign
	readonly anchor: Rect
	readonly gap: number
	readonly overlay: Rect
	readonly side: PlacementSide
}

function clamp(value: number, min: number, max: number) {
	return Math.min(Math.max(value, min), max)
}

function clampToViewport(value: number, start: number, overlaySize: number, viewportSize: number) {
	const end = start + Math.max(viewportSize - overlaySize, 0)
	return clamp(value, start, end)
}

function centerInViewport(viewport: Rect, overlay: Rect) {
	return {
		x: viewport.x + Math.floor((viewport.width - overlay.width) / 2),
		y: viewport.y + Math.floor((viewport.height - overlay.height) / 2)
	}
}

function resolveViewportPlacement(viewport: Rect, overlay: Rect, placement: Placement) {
	if (placement === "center") {
		return centerInViewport(viewport, overlay)
	}

	if (placement === "top-left") {
		return {
			x: viewport.x,
			y: viewport.y
		}
	}

	if (placement === "top-right") {
		return {
			x: viewport.x + viewport.width - overlay.width,
			y: viewport.y
		}
	}

	if (placement === "bottom-left") {
		return {
			x: viewport.x,
			y: viewport.y + viewport.height - overlay.height
		}
	}

	if (placement === "bottom-right") {
		return {
			x: viewport.x + viewport.width - overlay.width,
			y: viewport.y + viewport.height - overlay.height
		}
	}

	if (placement === "top") {
		return {
			x: centerInViewport(viewport, overlay).x,
			y: viewport.y
		}
	}

	if (placement === "bottom") {
		return {
			x: centerInViewport(viewport, overlay).x,
			y: viewport.y + viewport.height - overlay.height
		}
	}

	if (placement === "left") {
		return {
			x: viewport.x,
			y: centerInViewport(viewport, overlay).y
		}
	}

	return {
		x: viewport.x + viewport.width - overlay.width,
		y: centerInViewport(viewport, overlay).y
	}
}

function resolvePlacementAlign(request: PlacementRequest, fallbackAlign?: PlacementAlign) {
	if (
		request.placement === "center" ||
		request.placement === "top-left" ||
		request.placement === "bottom-left"
	) {
		return "start"
	}

	if (request.placement === "top-right" || request.placement === "bottom-right") {
		return "end"
	}

	return fallbackAlign ?? request.align ?? "center"
}

function resolvePlacementFromPlacement(request: PlacementRequest) {
	const [side, rawAlign] = request.placement?.split("-") as [
		PlacementSide | "center",
		PlacementAlign | "left" | "right" | undefined
	]
	let align: PlacementAlign | undefined
	if (rawAlign === "left") {
		align = "start"
	} else if (rawAlign === "right") {
		align = "end"
	} else {
		align = rawAlign
	}

	return {
		align: resolvePlacementAlign(request, align),
		placement: request.placement as Placement,
		side: side === "center" ? "bottom" : side
	}
}

function resolvePlacementFromAnchor(request: PlacementRequest) {
	const side = request.side ?? "bottom"
	const align = request.align ?? "center"
	return {
		align,
		placement: align === "center" ? side : (`${side}-${align}` as Placement),
		side
	}
}

function resolvePlacementParts(request: PlacementRequest) {
	if (request.placement) {
		return resolvePlacementFromPlacement(request)
	}

	if (request.anchorId) {
		return resolvePlacementFromAnchor(request)
	}

	return {
		align: request.align ?? "center",
		placement: "center" as Placement,
		side: "bottom" as PlacementSide
	}
}

function alignOffset(side: PlacementSide, align: PlacementAlign, anchor: Rect, overlay: Rect) {
	if (side === "top" || side === "bottom") {
		if (align === "start") {
			return anchor.x
		}

		if (align === "end") {
			return anchor.x + anchor.width - overlay.width
		}

		return anchor.x + Math.floor((anchor.width - overlay.width) / 2)
	}

	if (align === "start") {
		return anchor.y
	}

	if (align === "end") {
		return anchor.y + anchor.height - overlay.height
	}

	return anchor.y + Math.floor((anchor.height - overlay.height) / 2)
}

function shouldFlipSide({ anchor, gap, overlay, side, viewport }: CollisionInput) {
	if (side === "top") {
		return anchor.y - overlay.height - gap < viewport.y
	}

	if (side === "bottom") {
		return anchor.y + anchor.height + overlay.height + gap > viewport.y + viewport.height
	}

	if (side === "left") {
		return anchor.x - overlay.width - gap < viewport.x
	}

	return anchor.x + anchor.width + overlay.width + gap > viewport.x + viewport.width
}

function resolveCollisionSide({ anchor, collision, gap, overlay, side, viewport }: CollisionInput) {
	if (
		(collision === "flip" || collision === "flip-clamp") &&
		shouldFlipSide({
			anchor,
			collision,
			gap,
			overlay,
			side,
			viewport
		})
	) {
		if (side === "top") {
			return "bottom"
		}

		if (side === "bottom") {
			return "top"
		}

		return side === "left" ? "right" : "left"
	}

	return side
}

function resolveAnchoredPosition({ align, anchor, gap, overlay, side }: AnchoredPositionInput) {
	if (side === "left") {
		return {
			x: anchor.x - overlay.width - gap,
			y: alignOffset(side, align, anchor, overlay)
		}
	}

	if (side === "right") {
		return {
			x: anchor.x + anchor.width + gap,
			y: alignOffset(side, align, anchor, overlay)
		}
	}

	if (side === "top") {
		return {
			x: alignOffset(side, align, anchor, overlay),
			y: anchor.y - overlay.height - gap
		}
	}

	return {
		x: alignOffset(side, align, anchor, overlay),
		y: anchor.y + anchor.height + gap
	}
}

function clampPlacement(
	viewport: Rect,
	overlay: Rect,
	placement: Pick<PlacementResult, "x" | "y">
) {
	return {
		x: clampToViewport(placement.x, viewport.x, overlay.width, viewport.width),
		y: clampToViewport(placement.y, viewport.y, overlay.height, viewport.height)
	}
}

function isViewportPlacement(request: PlacementRequest, placement: Placement) {
	return !request.anchorId || placement === "center"
}

export {
	clampPlacement,
	isViewportPlacement,
	resolveAnchoredPosition,
	resolveCollisionSide,
	resolvePlacementParts,
	resolveViewportPlacement
}
