import type { AppError, AppResult, AppResultAsync } from "../errors/types.ts"
import type { ComponentId } from "../foundation/types.ts"
import type { InkwindTheme, InkwindThemeOverrides, PlacementOffsetToken } from "../tokens/types.ts"

export type AnchorId = ComponentId

export type OverlayId = ComponentId

export type Rect = {
	readonly height: number
	readonly width: number
	readonly x: number
	readonly y: number
}

export type ViewportRect = Rect

export type PlacementSide = "bottom" | "left" | "right" | "top"

export type PlacementAlign = "center" | "end" | "start"

export type PlacementCollision = "clamp" | "flip" | "flip-clamp" | "none"

export type Placement =
	| "bottom"
	| "bottom-end"
	| "bottom-start"
	| "center"
	| "left"
	| "left-end"
	| "left-start"
	| "right"
	| "right-end"
	| "right-start"
	| "top"
	| "top-end"
	| "top-left"
	| "top-right"
	| "top-start"
	| "bottom-left"
	| "bottom-right"

export type PlacementRequest = {
	readonly align?: PlacementAlign
	readonly anchorId?: AnchorId
	readonly collision?: PlacementCollision
	readonly gap?: PlacementOffsetToken | number
	readonly offset?: number
	readonly overlayId?: OverlayId
	readonly placement?: Placement
	readonly side?: PlacementSide
}

export type PlacementResult = {
	readonly align: PlacementAlign
	readonly clamped: boolean
	readonly placement: Placement
	readonly side: PlacementSide
	readonly x: number
	readonly y: number
}

export type GeometrySnapshot = {
	readonly anchors: Record<string, Rect>
	readonly overlays: Record<string, Rect>
	readonly viewport: ViewportRect
}

export type GeometryState = GeometrySnapshot

export type CollectionEntry = {
	readonly disabled?: boolean
	readonly id: string
	readonly label?: string
}

export type SelectionState = {
	readonly hoveredId?: string
	readonly selectedId?: string
}

export type CollectionState = {
	readonly items: readonly CollectionEntry[]
	readonly selection: SelectionState
}

export type FocusNode = {
	readonly active: boolean
	readonly collectionId?: string
	readonly id: string
	readonly mounts: number
	readonly order: number
}

export type FocusState = {
	readonly activeId?: string
	readonly nodes: Record<string, FocusNode>
}

export type InteractionState = {
	readonly collections: Record<string, CollectionState>
	readonly focus: FocusState
}

export type OverlayState = {
	readonly layers: readonly OverlayId[]
	readonly open: Record<string, boolean>
	readonly placements: Record<string, PlacementResult | undefined>
	readonly requests: Record<string, PlacementRequest | undefined>
}

export type KeyBinding = "activate" | "dismiss" | "move-next" | "move-previous" | "toggle"

export type PressIntent = "activate" | "dismiss" | "toggle"

export type Selector<State, Value> = (state: State) => Value

export type RuntimeStore<State> = {
	readonly getSnapshot: () => State
	readonly set: (nextState: State) => void
	readonly subscribe: (listener: () => void) => () => void
	readonly update: (updater: (state: State) => State) => State
}

export type RuntimeErrorCode =
	| "runtime_collection_conflict"
	| "runtime_collection_missing"
	| "runtime_focus_conflict"
	| "runtime_missing_anchor"
	| "runtime_missing_overlay"
	| "runtime_overlay_violation"
	| "runtime_provider_missing"
	| "runtime_unresolved_placement"

export type RuntimeError = AppError & {
	readonly code: RuntimeErrorCode
	readonly module: "runtime"
}

export type RuntimeResult<Value> = AppResult<Value, RuntimeError>

export type RuntimeResultAsync<Value> = AppResultAsync<Value, RuntimeError>

export type CollectionService = {
	readonly moveSelection: (collectionId: string, delta: 1 | -1) => RuntimeResult<SelectionState>
	readonly registerCollection: (
		collectionId: string,
		items: readonly CollectionEntry[]
	) => RuntimeResult<SelectionState>
	readonly setSelection: (
		collectionId: string,
		selectedId?: string
	) => RuntimeResult<SelectionState>
}

export type FocusService = {
	readonly focus: (id?: string) => RuntimeResult<FocusState>
	readonly register: (node: Omit<FocusNode, "mounts" | "order">) => RuntimeResult<FocusNode>
	readonly sync: (id: string, isFocused: boolean) => RuntimeResult<FocusState>
	readonly unregister: (id: string) => RuntimeResult<FocusState>
}

export type GeometryService = {
	readonly registerAnchor: (id: AnchorId, rect: Rect) => RuntimeResult<GeometrySnapshot>
	readonly registerOverlayRect: (id: OverlayId, rect: Rect) => RuntimeResult<GeometrySnapshot>
	readonly setViewport: (rect: ViewportRect) => RuntimeResult<GeometrySnapshot>
}

export type KeyboardService = {
	readonly resolveCollectionBinding: (
		input: string,
		key: Record<string, boolean | undefined>,
		orientation: "horizontal" | "vertical"
	) => KeyBinding | undefined
	readonly resolvePressIntent: (
		input: string,
		key: Record<string, boolean | undefined>
	) => PressIntent | undefined
}

export type OverlayService = {
	readonly registerOverlay: (
		id: OverlayId,
		rect: Rect,
		request?: PlacementRequest
	) => RuntimeResult<PlacementResult | undefined>
	readonly setOpen: (overlayId: OverlayId, open: boolean) => RuntimeResult<OverlayState>
	readonly syncOpenPlacements: () => RuntimeResult<OverlayState>
	readonly syncPlacement: (overlayId: OverlayId) => RuntimeResult<PlacementResult | undefined>
}

export type PlacementService = {
	readonly resolvePlacement: (request: PlacementRequest) => RuntimeResult<PlacementResult>
}

export type ThemeService = {
	readonly setTheme: (theme?: InkwindThemeOverrides | InkwindTheme) => RuntimeResult<InkwindTheme>
}

export type RuntimeServices = {
	readonly collections: CollectionService
	readonly focus: FocusService
	readonly geometry: GeometryService
	readonly keyboard: KeyboardService
	readonly overlays: OverlayService
	readonly placement: PlacementService
	readonly theme: ThemeService
}

export type RuntimeStores = {
	readonly geometryStore: RuntimeStore<GeometryState>
	readonly interactionStore: RuntimeStore<InteractionState>
	readonly overlayStore: RuntimeStore<OverlayState>
	readonly themeStore: RuntimeStore<InkwindTheme>
}

export type RuntimeOptions = {
	readonly theme?: InkwindTheme
	readonly viewport?: ViewportRect
}

export type Runtime = RuntimeStores & {
	readonly services: RuntimeServices
	readonly focus: (id?: string) => void
	readonly moveSelection: (collectionId: string, delta: 1 | -1) => string | undefined
	readonly registerAnchor: (id: AnchorId, rect: Rect) => void
	readonly registerCollection: (collectionId: string, items: readonly CollectionEntry[]) => void
	readonly registerOverlay: (
		id: OverlayId,
		rect: Rect,
		request?: PlacementRequest
	) => PlacementResult | undefined
	readonly resolvePlacement: (request: PlacementRequest) => PlacementResult | undefined
	readonly setOverlayOpen: (overlayId: OverlayId, open: boolean) => void
	readonly setSelection: (collectionId: string, selectedId?: string) => void
	readonly setTheme: (theme?: InkwindThemeOverrides | InkwindTheme) => void
	readonly setViewport: (rect: ViewportRect) => void
	readonly syncPlacement: (overlayId: OverlayId) => PlacementResult | undefined
}
