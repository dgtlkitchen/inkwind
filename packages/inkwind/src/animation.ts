export { AnimationProvider, useAnimationConfig } from "./animation/controller/provider.tsx"
export type {
	AnimationPlaybackControls as MotionAnimationControls,
	MotionValue as MotionValueHandle,
	SpringOptions as MotionSpringOptions
} from "./animation/engine/motion.ts"
export {
	animateValue,
	followValue,
	frame,
	frameData,
	frameSteps,
	interpolate,
	mapValue,
	mix,
	motionValue,
	propEffect,
	springValue,
	transformValue,
	useAnimationFrame,
	useMotionValue,
	useMotionValueEvent,
	useSpring,
	useTime,
	useTransform,
	useVelocity
} from "./animation/engine/motion.ts"
export { createAnimationError, errAnimation } from "./animation/errors.ts"
export { animationPresets } from "./animation/presets/registry.ts"
export { useAnimatedStyle } from "./animation/render/style.ts"
export type {
	AnimationConfig,
	AnimationControls,
	AnimationError,
	AnimationErrorCode,
	AnimationPreset,
	AnimationResult,
	AnimationResultAsync,
	AnimationSpec,
	AnimationStyle,
	AnimationValue,
	AnimationValueSource
} from "./animation/types.ts"
export {
	createAnimationValue,
	isAnimationValue,
	resolveAnimationValue,
	useAnimationValue
} from "./animation/values/create.ts"
