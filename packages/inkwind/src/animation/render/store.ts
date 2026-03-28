import { startTransition } from "react"
import type { StyleInput, StyleTarget } from "../../styling/types/index.ts"
import type { MotionValue } from "../engine/motion.ts"
import { propEffect } from "../engine/motion.ts"
import type { AnimationStyle } from "../types.ts"
import { isAnimationValue } from "../values/create.ts"
import { areAnimatedValuesEqual, quantizeAnimationValue } from "./quantize.ts"

type AnimationListener = () => void

type AnimatedStyleStore<Target extends StyleTarget> = {
	readonly cleanup: () => void
	readonly getSnapshot: () => Partial<StyleInput<Target>> | undefined
	readonly input: AnimationStyle<Target> | undefined
	readonly subscribe: (listener: AnimationListener) => () => void
}

const noop = () => undefined

function areAnimatedStyleInputsEqual<Target extends StyleTarget>(
	left: AnimationStyle<Target> | undefined,
	right: AnimationStyle<Target> | undefined
) {
	if (left === right) {
		return true
	}

	if (!(left && right)) {
		return false
	}

	const leftEntries = Object.entries(left)
	const rightEntries = Object.entries(right)
	if (leftEntries.length !== rightEntries.length) {
		return false
	}

	return leftEntries.every(([field, value]) => {
		const nextValue = right[field as keyof AnimationStyle<Target>]

		if (isAnimationValue(value) || isAnimationValue(nextValue)) {
			return value === nextValue
		}

		return areAnimatedValuesEqual(value, nextValue)
	})
}

function resolveAnimatedSnapshot<Target extends StyleTarget>(
	animatedStyle: AnimationStyle<Target> | undefined,
	subject: Record<string, unknown>
) {
	if (!animatedStyle) {
		return
	}

	const snapshot = Object.entries(animatedStyle).reduce<Record<string, unknown>>(
		(nextSnapshot, [field, value]) => {
			const resolved = field in subject ? subject[field] : value
			const quantized = quantizeAnimationValue(resolved)
			if (quantized !== undefined) {
				nextSnapshot[field] = quantized
			}

			return nextSnapshot
		},
		{}
	)

	return Object.keys(snapshot).length > 0 ? (snapshot as Partial<StyleInput<Target>>) : undefined
}

/**
 * Creates a concurrent-safe external store for animated style snapshots.
 */
export function createAnimatedStyleStore<Target extends StyleTarget>(
	animatedStyle: AnimationStyle<Target> | undefined
): AnimatedStyleStore<Target> {
	const listeners = new Set<AnimationListener>()
	const subject: Record<string, unknown> = {}
	const motionValues: Record<string, MotionValue<unknown>> = {}

	for (const [field, value] of Object.entries(animatedStyle ?? {})) {
		if (isAnimationValue(value)) {
			subject[field] = value.get()
			motionValues[field] = value
			continue
		}

		subject[field] = value
	}

	let snapshot = resolveAnimatedSnapshot(animatedStyle, subject)
	const cleanupEffect =
		Object.keys(motionValues).length > 0 ? propEffect(subject, motionValues) : noop

	const emitChange = () => {
		for (const [field, value] of Object.entries(motionValues)) {
			subject[field] = value.get()
		}

		const nextSnapshot = resolveAnimatedSnapshot(animatedStyle, subject)
		if (areAnimatedValuesEqual(snapshot, nextSnapshot)) {
			return
		}

		snapshot = nextSnapshot
		startTransition(() => {
			for (const listener of listeners) {
				listener()
			}
		})
	}

	const unsubscribers = Object.values(motionValues).map((value) => value.on("change", emitChange))

	return {
		cleanup: () => {
			cleanupEffect()
			for (const unsubscribe of unsubscribers) {
				unsubscribe()
			}
			listeners.clear()
		},
		getSnapshot: () => snapshot,
		input: animatedStyle,
		subscribe: (listener) => {
			listeners.add(listener)

			return () => {
				listeners.delete(listener)
			}
		}
	}
}

export { areAnimatedStyleInputsEqual }
