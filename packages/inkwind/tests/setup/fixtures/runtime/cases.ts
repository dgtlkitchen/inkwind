import type {
	AnchorId,
	OverlayId,
	PlacementRequest,
	Rect,
	Runtime
} from "../../../../src/runtime/types.ts"
import type { InkwindThemeOverrides, TerminalColor } from "../../../../src/tokens/types.ts"

type PlacementCase = {
	readonly anchor?: Rect
	readonly expected: {
		readonly clamped: boolean
		readonly x: number
		readonly y: number
	}
	readonly name: string
	readonly overlay: Rect
	readonly request?: Omit<PlacementRequest, "anchorId" | "overlayId">
	readonly viewport?: Rect
}

type PlacementRefreshCase = {
	readonly after: {
		readonly x: number
		readonly y: number
	}
	readonly arrange: (
		runtime: Runtime,
		ids: {
			readonly anchorId: AnchorId
			readonly overlayId: OverlayId
		}
	) => void
	readonly before: {
		readonly x: number
		readonly y: number
	}
	readonly mutate: (
		runtime: Runtime,
		ids: {
			readonly anchorId: AnchorId
			readonly overlayId: OverlayId
		}
	) => void
	readonly name: string
}

type RequestResetCase = {
	readonly expected: {
		readonly x: number
		readonly y: number
	}
	readonly name: string
}

type ProviderThemeCase = {
	readonly expected: {
		readonly accent: TerminalColor
		readonly placementSm: number
	}
	readonly initialTheme: InkwindThemeOverrides
	readonly name: string
	readonly nextTheme?: InkwindThemeOverrides
	readonly runtimeTheme?: InkwindThemeOverrides
}

type ProviderRuntimeSwapCase = {
	readonly expected: {
		readonly nextRuntime: {
			readonly accent: TerminalColor
			readonly placementSm: number
		}
		readonly previousRuntime: {
			readonly accent: TerminalColor
			readonly placementSm: number
		}
	}
	readonly name: string
	readonly nextTheme?: InkwindThemeOverrides
	readonly previousRuntimeTheme: InkwindThemeOverrides
	readonly providerTheme: InkwindThemeOverrides
	readonly runtimeTheme: InkwindThemeOverrides
}

type ProviderUnmountCase = {
	readonly expected: {
		readonly accent: TerminalColor
		readonly placementSm: number
	}
	readonly name: string
	readonly runtimeTheme: InkwindThemeOverrides
	readonly theme: InkwindThemeOverrides
}

function createRuntimeSelectionCases() {
	return [
		{
			name: "moveSelection advances through registered items"
		}
	]
}

function createRuntimeCollectionConflictCases() {
	return [
		{
			collectionId: "tabs:duplicate",
			expectedCode: "runtime_collection_conflict" as const,
			items: [
				{
					id: "overview"
				},
				{
					id: "overview"
				}
			] as const,
			name: "registerCollection reports duplicate item ids at the runtime boundary"
		}
	]
}

function createPlacementCases(): PlacementCase[] {
	return [
		{
			expected: {
				clamped: false,
				x: 30,
				y: 9
			},
			name: "resolvePlacement centers overlays without anchors",
			overlay: {
				height: 6,
				width: 20,
				x: 0,
				y: 0
			}
		},
		{
			expected: {
				clamped: true,
				x: 0,
				y: 0
			},
			name: "resolvePlacement clamps oversized centered overlays into the viewport",
			overlay: {
				height: 8,
				width: 48,
				x: 0,
				y: 0
			},
			viewport: {
				height: 6,
				width: 20,
				x: 0,
				y: 0
			}
		},
		{
			anchor: {
				height: 1,
				width: 1,
				x: 9,
				y: 3
			},
			expected: {
				clamped: true,
				x: 0,
				y: 0
			},
			name: "resolvePlacement clamps oversized anchored overlays into the viewport",
			overlay: {
				height: 5,
				width: 12,
				x: 0,
				y: 0
			},
			request: {
				side: "bottom"
			},
			viewport: {
				height: 4,
				width: 10,
				x: 0,
				y: 0
			}
		}
	]
}

function createAnchorRefreshCase(): PlacementRefreshCase {
	return {
		after: {
			x: 9,
			y: 11
		},
		arrange: (runtime, ids) => {
			runtime.setOverlayOpen(ids.overlayId, true)
			runtime.registerAnchor(ids.anchorId, {
				height: 1,
				width: 4,
				x: 2,
				y: 2
			})
			runtime.registerOverlay(
				ids.overlayId,
				{
					height: 3,
					width: 6,
					x: 0,
					y: 0
				},
				{
					anchorId: ids.anchorId,
					gap: "anchorGap",
					overlayId: ids.overlayId,
					side: "bottom"
				}
			)
		},
		before: {
			x: 1,
			y: 5
		},
		mutate: (runtime, ids) => {
			runtime.registerAnchor(ids.anchorId, {
				height: 1,
				width: 4,
				x: 10,
				y: 8
			})
		},
		name: "open overlay placements refresh when anchors move"
	}
}

function createViewportRefreshCase(): PlacementRefreshCase {
	return {
		after: {
			x: 10,
			y: 3
		},
		arrange: (runtime, ids) => {
			runtime.setOverlayOpen(ids.overlayId, true)
			runtime.registerOverlay(
				ids.overlayId,
				{
					height: 6,
					width: 20,
					x: 0,
					y: 0
				},
				{
					overlayId: ids.overlayId
				}
			)
		},
		before: {
			x: 30,
			y: 9
		},
		mutate: (runtime) => {
			runtime.setViewport({
				height: 12,
				width: 40,
				x: 0,
				y: 0
			})
		},
		name: "open overlay placements refresh when the viewport changes"
	}
}

function createThemeRefreshCase(): PlacementRefreshCase {
	return {
		after: {
			x: 5,
			y: 8
		},
		arrange: (runtime, ids) => {
			runtime.setOverlayOpen(ids.overlayId, true)
			runtime.registerAnchor(ids.anchorId, {
				height: 1,
				width: 4,
				x: 6,
				y: 2
			})
			runtime.registerOverlay(
				ids.overlayId,
				{
					height: 3,
					width: 6,
					x: 0,
					y: 0
				},
				{
					anchorId: ids.anchorId,
					gap: "anchorGap",
					overlayId: ids.overlayId,
					side: "bottom"
				}
			)
		},
		before: {
			x: 5,
			y: 5
		},
		mutate: (runtime) => {
			runtime.setTheme({
				placement: {
					anchorGap: 5
				}
			})
		},
		name: "open overlay placements refresh when the theme placement tokens change"
	}
}

function createPlacementRefreshCases(): PlacementRefreshCase[] {
	return [
		createAnchorRefreshCase(),
		createViewportRefreshCase(),
		createThemeRefreshCase()
	]
}

function createRequestResetCases(): RequestResetCase[] {
	return [
		{
			expected: {
				x: 37,
				y: 10
			},
			name: "registerOverlay clears stale requests when switching back to centered placement"
		}
	]
}

function createProviderThemeCases(): ProviderThemeCase[] {
	return [
		{
			expected: {
				accent: "yellow",
				placementSm: 5
			},
			initialTheme: {
				placement: {
					anchorGap: 1
				}
			},
			name: "InkwindProvider syncs theme prop updates into the runtime",
			nextTheme: {
				colors: {
					accent: "yellow"
				},
				placement: {
					anchorGap: 5
				}
			}
		},
		{
			expected: {
				accent: "yellow",
				placementSm: 5
			},
			initialTheme: {
				colors: {
					accent: "green"
				},
				placement: {
					anchorGap: 3
				}
			},
			name: "InkwindProvider restores a runtime's previous theme when the theme prop is removed",
			runtimeTheme: {
				colors: {
					accent: "yellow"
				},
				placement: {
					anchorGap: 5
				}
			}
		}
	]
}

function createProviderRuntimeSwapCases(): ProviderRuntimeSwapCase[] {
	return [
		createProviderRuntimeSwapRemovalCase(),
		createProviderRuntimeSwapRethemeCase()
	]
}

function createProviderRuntimeSwapRemovalCase(): ProviderRuntimeSwapCase {
	return {
		expected: {
			nextRuntime: {
				accent: "yellow",
				placementSm: 5
			},
			previousRuntime: {
				accent: "blue",
				placementSm: 6
			}
		},
		name: "InkwindProvider does not reset a newly swapped runtime when the theme prop is removed",
		previousRuntimeTheme: {
			colors: {
				accent: "blue"
			},
			placement: {
				anchorGap: 6
			}
		},
		providerTheme: {
			colors: {
				accent: "magenta"
			},
			placement: {
				anchorGap: 4
			}
		},
		runtimeTheme: {
			colors: {
				accent: "yellow"
			},
			placement: {
				anchorGap: 5
			}
		}
	}
}

function createProviderRuntimeSwapRethemeCase(): ProviderRuntimeSwapCase {
	return {
		expected: {
			nextRuntime: {
				accent: "green",
				placementSm: 3
			},
			previousRuntime: {
				accent: "blue",
				placementSm: 6
			}
		},
		name: "InkwindProvider restores the previous runtime before theming a newly swapped runtime",
		nextTheme: {
			colors: {
				accent: "green"
			},
			placement: {
				anchorGap: 3
			}
		},
		previousRuntimeTheme: {
			colors: {
				accent: "blue"
			},
			placement: {
				anchorGap: 6
			}
		},
		providerTheme: {
			colors: {
				accent: "magenta"
			},
			placement: {
				anchorGap: 4
			}
		},
		runtimeTheme: {
			colors: {
				accent: "yellow"
			},
			placement: {
				anchorGap: 5
			}
		}
	}
}

function createProviderUnmountCases(): ProviderUnmountCase[] {
	return [
		{
			expected: {
				accent: "yellow",
				placementSm: 5
			},
			name: "InkwindProvider restores the previous runtime when the provider unmounts",
			runtimeTheme: {
				colors: {
					accent: "yellow"
				},
				placement: {
					anchorGap: 5
				}
			},
			theme: {
				colors: {
					accent: "magenta"
				},
				placement: {
					anchorGap: 4
				}
			}
		}
	]
}

export {
	createPlacementCases,
	createPlacementRefreshCases,
	createProviderRuntimeSwapCases,
	createProviderThemeCases,
	createProviderUnmountCases,
	createRequestResetCases,
	createRuntimeCollectionConflictCases,
	createRuntimeSelectionCases
}
