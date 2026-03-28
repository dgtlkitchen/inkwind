import { err, ok } from "neverthrow"
import type {
	GeometryState,
	OverlayId,
	OverlayService,
	OverlayState,
	PlacementRequest,
	PlacementResult,
	PlacementService,
	RuntimeError,
	RuntimeStore
} from "../types.ts"

function sameRect(
	currentRect: GeometryState["overlays"][string] | undefined,
	nextRect: GeometryState["viewport"]
) {
	return (
		currentRect?.height === nextRect.height &&
		currentRect?.width === nextRect.width &&
		currentRect?.x === nextRect.x &&
		currentRect?.y === nextRect.y
	)
}

function sameRequest(
	currentRequest: OverlayState["requests"][string],
	nextRequest: OverlayState["requests"][string]
) {
	return JSON.stringify(currentRequest ?? null) === JSON.stringify(nextRequest ?? null)
}

function samePlacement(
	currentPlacement: OverlayState["placements"][string],
	nextPlacement: OverlayState["placements"][string]
) {
	return JSON.stringify(currentPlacement ?? null) === JSON.stringify(nextPlacement ?? null)
}

function createLayers(layers: readonly OverlayId[], overlayId: OverlayId, open: boolean) {
	if (!open) {
		return layers.filter((entry) => entry !== overlayId)
	}

	return [
		...layers.filter((entry) => entry !== overlayId),
		overlayId
	]
}

function resolveRequest(state: OverlayState, overlayId: OverlayId): PlacementRequest {
	return state.requests[overlayId]
		? {
				...state.requests[overlayId],
				overlayId
			}
		: {
				overlayId
			}
}

function updatePlacements(
	overlayStore: RuntimeStore<OverlayState>,
	overlayId: OverlayId,
	placement: PlacementResult | undefined
) {
	overlayStore.update((state) =>
		samePlacement(state.placements[overlayId], placement)
			? state
			: {
					...state,
					placements: {
						...state.placements,
						[overlayId]: placement
					}
				}
	)
}

function createSyncPlacement({
	overlayStore,
	placementService
}: {
	readonly overlayStore: RuntimeStore<OverlayState>
	readonly placementService: PlacementService
}): OverlayService["syncPlacement"] {
	return (overlayId) => {
		const result = placementService.resolvePlacement(
			resolveRequest(overlayStore.getSnapshot(), overlayId)
		)
		if (result.isErr()) {
			updatePlacements(overlayStore, overlayId, undefined)
			return err(result.error)
		}

		updatePlacements(overlayStore, overlayId, result.value)
		return ok(result.value)
	}
}

function registerOverlayRect(
	geometryStore: RuntimeStore<GeometryState>,
	id: OverlayId,
	rect: GeometryState["viewport"]
) {
	const currentOverlay = geometryStore.getSnapshot().overlays[id]
	if (sameRect(currentOverlay, rect)) {
		return
	}

	geometryStore.update((state) => ({
		...state,
		overlays: {
			...state.overlays,
			[id]: rect
		}
	}))
}

function updateOverlayRequest(
	overlayStore: RuntimeStore<OverlayState>,
	id: OverlayId,
	request: PlacementRequest | undefined
) {
	const nextRequest = request
		? {
				...request,
				overlayId: request.overlayId ?? id
			}
		: undefined

	overlayStore.update((state) => {
		if (sameRequest(state.requests[id], nextRequest)) {
			return state
		}

		const requests = {
			...state.requests
		}

		if (nextRequest) {
			requests[id] = nextRequest
		} else {
			delete requests[id]
		}

		return {
			...state,
			requests
		}
	})
}

function setOverlayOpenState(
	overlayStore: RuntimeStore<OverlayState>,
	overlayId: OverlayId,
	open: boolean
): ReturnType<OverlayService["setOpen"]> {
	return ok(
		overlayStore.update((state) =>
			state.open[overlayId] === open
				? state
				: {
						...state,
						layers: createLayers(state.layers, overlayId, open),
						open: {
							...state.open,
							[overlayId]: open
						}
					}
		)
	)
}

function syncOpenOverlayPlacements(
	overlayStore: RuntimeStore<OverlayState>,
	syncPlacement: OverlayService["syncPlacement"]
): ReturnType<OverlayService["syncOpenPlacements"]> {
	let firstError: RuntimeError | undefined

	for (const [overlayId, open] of Object.entries(overlayStore.getSnapshot().open)) {
		if (!open) {
			continue
		}

		const result = syncPlacement(overlayId as OverlayId)
		if (result.isErr() && !firstError) {
			firstError = result.error
		}
	}

	return firstError ? err(firstError) : ok(overlayStore.getSnapshot())
}

export function createOverlayService({
	geometryStore,
	overlayStore,
	placementService
}: {
	readonly geometryStore: RuntimeStore<GeometryState>
	readonly overlayStore: RuntimeStore<OverlayState>
	readonly placementService: PlacementService
}): OverlayService {
	const syncPlacement = createSyncPlacement({
		overlayStore,
		placementService
	})

	return {
		registerOverlay: (id, rect, request) => {
			registerOverlayRect(geometryStore, id, rect)
			updateOverlayRequest(overlayStore, id, request)
			return syncPlacement(id)
		},
		setOpen: (overlayId, open) => setOverlayOpenState(overlayStore, overlayId, open),
		syncOpenPlacements: () => syncOpenOverlayPlacements(overlayStore, syncPlacement),
		syncPlacement
	}
}
