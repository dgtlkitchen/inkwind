import { ok } from "neverthrow"
import type {
	GeometryService,
	GeometrySnapshot,
	GeometryState,
	OverlayId,
	Rect,
	RuntimeStore,
	ViewportRect
} from "../types.ts"

function sameRect(currentRect: Rect | undefined, nextRect: Rect) {
	return (
		currentRect?.height === nextRect.height &&
		currentRect?.width === nextRect.width &&
		currentRect?.x === nextRect.x &&
		currentRect?.y === nextRect.y
	)
}

function updateGeometry(
	geometryStore: RuntimeStore<GeometryState>,
	updater: (state: GeometryState) => GeometryState
) {
	return geometryStore.update((state) => updater(state))
}

function createGeometrySnapshot(state: GeometryState): GeometrySnapshot {
	return {
		anchors: state.anchors,
		overlays: state.overlays,
		viewport: state.viewport
	}
}

export function createGeometryService(
	geometryStore: RuntimeStore<GeometryState>,
	onInvalidate: () => void
): GeometryService {
	return {
		registerAnchor: (id, rect) => {
			let changed = false
			const nextState = updateGeometry(geometryStore, (state) => {
				if (sameRect(state.anchors[id], rect)) {
					return state
				}

				changed = true
				return {
					...state,
					anchors: {
						...state.anchors,
						[id]: rect
					}
				}
			})

			if (changed) {
				onInvalidate()
			}

			return ok(createGeometrySnapshot(nextState))
		},
		registerOverlayRect: (id: OverlayId, rect: Rect) => {
			let changed = false
			const nextState = updateGeometry(geometryStore, (state) => {
				if (sameRect(state.overlays[id], rect)) {
					return state
				}

				changed = true
				return {
					...state,
					overlays: {
						...state.overlays,
						[id]: rect
					}
				}
			})

			if (changed) {
				onInvalidate()
			}

			return ok(createGeometrySnapshot(nextState))
		},
		setViewport: (rect: ViewportRect) => {
			let changed = false
			const nextState = updateGeometry(geometryStore, (state) => {
				if (sameRect(state.viewport, rect)) {
					return state
				}

				changed = true
				return {
					...state,
					viewport: rect
				}
			})

			if (changed) {
				onInvalidate()
			}
			return ok(createGeometrySnapshot(nextState))
		}
	}
}
