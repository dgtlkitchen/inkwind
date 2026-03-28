import type { Result } from "neverthrow"
import { formatError } from "../../errors/format.ts"
import { createTheme } from "../../tokens/theme.ts"
import { createCollectionService } from "../collections/service.ts"
import { createFocusService } from "../focus/service.ts"
import { resolvePlacement } from "../geometry/resolve.ts"
import { createGeometryService } from "../geometry/service.ts"
import { createKeyboardService } from "../keyboard/service.ts"
import { createOverlayService } from "../overlays/service.ts"
import { createRuntimeStore } from "../state/store.ts"
import { createThemeService } from "../theme/service.ts"
import type {
	GeometryState,
	InteractionState,
	OverlayId,
	OverlayService,
	OverlayState,
	PlacementService,
	Runtime,
	RuntimeOptions
} from "../types.ts"

const DEFAULT_VIEWPORT = {
	height: 24,
	width: 80,
	x: 0,
	y: 0
} as const

function reportRuntimeError(error: Parameters<typeof formatError>[0]) {
	process.stderr.write(`${formatError(error)}\n`)
}

function createStores(options?: RuntimeOptions) {
	return {
		geometryStore: createRuntimeStore<GeometryState>({
			anchors: {},
			overlays: {},
			viewport: options?.viewport ?? DEFAULT_VIEWPORT
		}),
		interactionStore: createRuntimeStore<InteractionState>({
			collections: {},
			focus: {
				nodes: {}
			}
		}),
		overlayStore: createRuntimeStore<OverlayState>({
			layers: [],
			open: {},
			placements: {},
			requests: {}
		}),
		themeStore: createRuntimeStore(createTheme(options?.theme))
	}
}

function unwrap<Value>(result: Result<Value, never> | Result<Value, unknown>) {
	return result.match(
		(value) => value,
		() => undefined
	)
}

function createPlacementService(
	runtime: Pick<Runtime, "geometryStore" | "themeStore">
): PlacementService {
	return {
		resolvePlacement: (request) =>
			resolvePlacement(
				runtime.themeStore.getSnapshot(),
				runtime.geometryStore.getSnapshot(),
				request
			)
	}
}

function createServices({
	collectionsService,
	focusService,
	geometryService,
	keyboardService,
	overlayService,
	placementService,
	themeService
}: {
	readonly collectionsService: ReturnType<typeof createCollectionService>
	readonly focusService: ReturnType<typeof createFocusService>
	readonly geometryService: ReturnType<typeof createGeometryService>
	readonly keyboardService: ReturnType<typeof createKeyboardService>
	readonly overlayService: OverlayService
	readonly placementService: PlacementService
	readonly themeService: ReturnType<typeof createThemeService>
}) {
	return {
		collections: collectionsService,
		focus: focusService,
		geometry: geometryService,
		keyboard: keyboardService,
		overlays: overlayService,
		placement: placementService,
		theme: themeService
	}
}

function createRuntimeApi({
	collectionsService,
	focusService,
	geometryService,
	overlayService,
	placementService,
	services,
	stores,
	themeService
}: {
	readonly collectionsService: ReturnType<typeof createCollectionService>
	readonly focusService: ReturnType<typeof createFocusService>
	readonly geometryService: ReturnType<typeof createGeometryService>
	readonly overlayService: OverlayService
	readonly placementService: PlacementService
	readonly services: Runtime["services"]
	readonly stores: ReturnType<typeof createStores>
	readonly themeService: ReturnType<typeof createThemeService>
}): Runtime {
	return {
		...stores,
		focus: (id) => {
			focusService.focus(id)
		},
		moveSelection: (collectionId, delta) =>
			collectionsService.moveSelection(collectionId, delta).match(
				(selection) => selection.selectedId,
				() => undefined
			),
		registerAnchor: (id, rect) => {
			geometryService.registerAnchor(id, rect)
		},
		registerCollection: (collectionId, items) => {
			collectionsService.registerCollection(collectionId, items).match(
				() => undefined,
				(error) => {
					reportRuntimeError(error)
				}
			)
		},
		registerOverlay: (id, rect, request) =>
			unwrap(overlayService.registerOverlay(id, rect, request)),
		resolvePlacement: (request) => unwrap(placementService.resolvePlacement(request)),
		services,
		setOverlayOpen: (overlayId: OverlayId, open) => {
			overlayService.setOpen(overlayId, open)
		},
		setSelection: (collectionId, selectedId) => {
			collectionsService.setSelection(collectionId, selectedId)
		},
		setTheme: (theme) => {
			themeService.setTheme(theme)
		},
		setViewport: (rect) => {
			geometryService.setViewport(rect)
		},
		syncPlacement: (overlayId) => unwrap(overlayService.syncPlacement(overlayId))
	}
}

/**
 * Creates the stable runtime container used by `InkwindProvider`.
 */
export function createRuntime(options?: RuntimeOptions): Runtime {
	const stores = createStores(options)
	let overlayService: OverlayService | undefined
	const placementService = createPlacementService(stores)
	const geometryService = createGeometryService(stores.geometryStore, () => {
		overlayService?.syncOpenPlacements()
	})

	overlayService = createOverlayService({
		geometryStore: stores.geometryStore,
		overlayStore: stores.overlayStore,
		placementService
	})

	const themeService = createThemeService({
		overlayService,
		themeStore: stores.themeStore
	})
	const collectionsService = createCollectionService(stores.interactionStore)
	const focusService = createFocusService(stores.interactionStore)
	const keyboardService = createKeyboardService()
	const services = createServices({
		collectionsService,
		focusService,
		geometryService,
		keyboardService,
		overlayService,
		placementService,
		themeService
	})

	return createRuntimeApi({
		collectionsService,
		focusService,
		geometryService,
		overlayService,
		placementService,
		services,
		stores,
		themeService
	})
}
