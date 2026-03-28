import type { MotionValue } from "../engine/motion.ts"
import { isMotionValue, motionValue, useMotionValue } from "../engine/motion.ts"
import type { AnimationValue, AnimationValueSource } from "../types.ts"

/**
 * Creates a Motion-backed animation value for terminal rendering.
 */
export function createAnimationValue<Value>(initial: Value): AnimationValue<Value> {
	return motionValue(initial)
}

/**
 * React hook for a Motion-backed animation value.
 */
export function useAnimationValue<Value>(initial: Value): AnimationValue<Value> {
	return useMotionValue(initial)
}

export function isAnimationValue(value: unknown): value is MotionValue<unknown> {
	return isMotionValue(value)
}

export function resolveAnimationValue<Value>(value: AnimationValueSource<Value>): Value {
	return (isAnimationValue(value) ? value.get() : value) as Value
}
