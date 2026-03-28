import { err, ok } from "neverthrow"
import { createRuntimeError } from "../errors.ts"
import type {
	FocusNode,
	FocusService,
	FocusState,
	InteractionState,
	RuntimeStore
} from "../types.ts"

function createFocusConflict(id: string, context?: Record<string, unknown>) {
	return createRuntimeError(
		"runtime_focus_conflict",
		`Focus node "${id}" could not be registered.`,
		{
			id,
			...context
		}
	)
}

function nextFocusOrder(nodes: FocusState["nodes"]) {
	return Object.keys(nodes).length
}

function updateFocusState(
	interactionStore: RuntimeStore<InteractionState>,
	updater: (state: FocusState) => FocusState
) {
	return interactionStore.update((state) => {
		const nextFocus = updater(state.focus)
		if (nextFocus.activeId === state.focus.activeId && nextFocus.nodes === state.focus.nodes) {
			return state
		}

		return {
			...state,
			focus: nextFocus
		}
	}).focus
}

function focusNode(
	interactionStore: RuntimeStore<InteractionState>,
	id: string | undefined
): ReturnType<FocusService["focus"]> {
	return ok(
		updateFocusState(interactionStore, (state) =>
			state.activeId === id
				? state
				: {
						...state,
						activeId: id
					}
		)
	)
}

function registerFocusNode(
	interactionStore: RuntimeStore<InteractionState>,
	node: Omit<FocusNode, "mounts" | "order">
): ReturnType<FocusService["register"]> {
	const current = interactionStore.getSnapshot().focus.nodes[node.id]
	if (current && (current.collectionId !== node.collectionId || current.active !== node.active)) {
		return err(
			createFocusConflict(node.id, {
				current,
				next: node
			})
		)
	}

	const nextNode: FocusNode = current
		? {
				...current,
				mounts: current.mounts + 1
			}
		: {
				...node,
				mounts: 1,
				order: nextFocusOrder(interactionStore.getSnapshot().focus.nodes)
			}

	updateFocusState(interactionStore, (state) =>
		current
			? {
					...state,
					nodes: {
						...state.nodes,
						[node.id]: nextNode
					}
				}
			: {
					...state,
					nodes: {
						...state.nodes,
						[node.id]: nextNode
					}
				}
	)

	return ok(nextNode)
}

function syncFocusNode(
	interactionStore: RuntimeStore<InteractionState>,
	id: string,
	isFocused: boolean
): ReturnType<FocusService["sync"]> {
	return ok(
		updateFocusState(interactionStore, (state) => {
			if (isFocused) {
				return {
					...state,
					activeId: id
				}
			}

			if (state.activeId !== id) {
				return state
			}

			return {
				...state,
				activeId: undefined
			}
		})
	)
}

function unregisterFocusNode(
	interactionStore: RuntimeStore<InteractionState>,
	id: string
): ReturnType<FocusService["unregister"]> {
	return ok(
		updateFocusState(interactionStore, (state) => {
			const current = state.nodes[id]
			if (!current) {
				return state
			}

			if (current.mounts > 1) {
				return {
					...state,
					nodes: {
						...state.nodes,
						[id]: {
							...current,
							mounts: current.mounts - 1
						}
					}
				}
			}

			const nodes = {
				...state.nodes
			}
			delete nodes[id]

			return {
				activeId: state.activeId === id ? undefined : state.activeId,
				nodes
			}
		})
	)
}

export function createFocusService(interactionStore: RuntimeStore<InteractionState>): FocusService {
	return {
		focus: (id) => focusNode(interactionStore, id),
		register: (node) => registerFocusNode(interactionStore, node),
		sync: (id, isFocused) => syncFocusNode(interactionStore, id, isFocused),
		unregister: (id) => unregisterFocusNode(interactionStore, id)
	}
}
