import { ok } from "neverthrow"
import * as React from "react"
import { useContext, useRef, useSyncExternalStore } from "react"
import { formatError } from "../../errors/format.ts"
import { errRuntime } from "../errors.ts"
import type {
	InteractionState,
	OverlayId,
	OverlayState,
	PlacementRequest,
	PlacementResult,
	Runtime,
	RuntimeResult,
	RuntimeStore,
	Selector
} from "../types.ts"
import { createRuntime } from "./create.ts"
import { RuntimeContext } from "./provider.tsx"

type OwnerNode = {
	readonly return?: OwnerNode | null
	readonly stateNode?: object | null
}

type RootFallbackState = {
	readonly runtime: Runtime
	warned: boolean
}

type ReactWithInternals = typeof React & {
	readonly __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE?: {
		readonly A?: {
			readonly getOwner?: () => OwnerNode | null
		}
	}
}

const fallbackStateByRoot = new WeakMap<object, RootFallbackState>()
let detachedFallbackState: RootFallbackState | undefined
let ownerRootResolver = defaultResolveOwnerRoot

function writeRuntimeError(message: string) {
	process.stderr.write(`${message}\n`)
}

function createFallbackState(): RootFallbackState {
	return {
		runtime: createRuntime(),
		warned: false
	}
}

function defaultResolveOwnerRoot(): object | undefined {
	const owner = (
		React as ReactWithInternals
	).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE?.A?.getOwner?.()
	if (!owner) {
		return
	}

	let root = owner
	while (root.return) {
		root = root.return
	}

	return root.stateNode ?? root
}

function resolveOwnerRoot(): object | undefined {
	return ownerRootResolver()
}

function setOwnerRootResolverForTests(
	resolver: (() => object | undefined) | undefined = defaultResolveOwnerRoot
) {
	ownerRootResolver = resolver
}

function resolveFallbackState(): RootFallbackState {
	const ownerRoot = resolveOwnerRoot()
	if (!ownerRoot) {
		detachedFallbackState ??= createFallbackState()
		return detachedFallbackState
	}

	const existingState = fallbackStateByRoot.get(ownerRoot)
	if (existingState) {
		return existingState
	}

	const nextState = createFallbackState()
	fallbackStateByRoot.set(ownerRoot, nextState)
	return nextState
}

export function resolveRuntimeContext(runtime: Runtime | undefined): RuntimeResult<Runtime> {
	return runtime
		? ok(runtime)
		: errRuntime(
				"runtime_provider_missing",
				"InkwindProvider is required before using runtime hooks."
			)
}

export { resolveOwnerRoot, setOwnerRootResolverForTests }

/**
 * Returns the active runtime container from provider context.
 */
export function useInkwindRuntime(): Runtime {
	return resolveRuntimeContext(useContext(RuntimeContext)).match(
		(value) => value,
		(error) => {
			const fallbackState = resolveFallbackState()
			if (!fallbackState.warned) {
				writeRuntimeError(formatError(error))
				fallbackState.warned = true
			}

			return fallbackState.runtime
		}
	)
}

/**
 * Subscribes to one store slice without broadcasting the whole runtime object.
 */
export function useRuntimeSelector<State, Value>(
	store: RuntimeStore<State>,
	selector: Selector<State, Value>
): Value {
	const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)
	const cacheRef = useRef<{
		readonly selector: Selector<State, Value>
		readonly snapshot: State
		readonly value: Value
	} | null>(null)

	if (
		!cacheRef.current ||
		cacheRef.current.selector !== selector ||
		cacheRef.current.snapshot !== snapshot
	) {
		cacheRef.current = {
			selector,
			snapshot,
			value: selector(snapshot)
		}
	}

	return cacheRef.current.value
}

export function useFocusState(collectionId?: string) {
	const runtime = useInkwindRuntime()
	return useRuntimeSelector(runtime.interactionStore, (state: InteractionState) => ({
		focusedId: state.focus.activeId,
		hoveredId: collectionId ? state.collections[collectionId]?.selection.hoveredId : undefined,
		selectedId: collectionId ? state.collections[collectionId]?.selection.selectedId : undefined
	}))
}

export function useOverlayState(): OverlayState
export function useOverlayState(overlayId: OverlayId): {
	layer: number
	open: boolean
	placement: PlacementResult | undefined
	request: PlacementRequest | undefined
}
export function useOverlayState(overlayId?: OverlayId) {
	const runtime = useInkwindRuntime()
	return useRuntimeSelector(runtime.overlayStore, (state: OverlayState) =>
		overlayId
			? {
					layer: state.layers.indexOf(overlayId),
					open: state.open[overlayId] ?? false,
					placement: state.placements[overlayId],
					request: state.requests[overlayId]
				}
			: state
	)
}
