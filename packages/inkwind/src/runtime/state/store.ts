import type { RuntimeStore } from "../types.ts"

/**
 * Creates a small subscription store used by runtime services.
 */
export function createRuntimeStore<State>(initialState: State): RuntimeStore<State> {
	let state = initialState
	const listeners = new Set<() => void>()

	return {
		getSnapshot: () => state,
		set: (nextState) => {
			if (Object.is(state, nextState)) {
				return
			}

			state = nextState
			for (const listener of listeners) {
				listener()
			}
		},
		subscribe: (listener) => {
			listeners.add(listener)
			return () => listeners.delete(listener)
		},
		update: (updater) => {
			const nextState = updater(state)
			if (Object.is(state, nextState)) {
				return state
			}

			state = nextState
			for (const listener of listeners) {
				listener()
			}
			return nextState
		}
	}
}
