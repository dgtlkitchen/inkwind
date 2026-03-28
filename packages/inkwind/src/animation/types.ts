import type { AnimationPlaybackControls, MotionValue, SpringOptions } from "motion"
import type { AppError, AppResult, AppResultAsync } from "../errors/types.ts"
import type { StyleInput, StyleTarget } from "../styling/types/index.ts"
import type { MotionToken } from "../tokens/types.ts"

type AnimationMotionValue<Value> =
	Extract<Exclude<Value, undefined>, number> extends never
		? Exclude<Value, undefined>
		: Extract<Exclude<Value, undefined>, number>

export type AnimationConfig = {
	readonly maxFps?: number
}

export type AnimationSpec = Readonly<SpringOptions>

export type AnimationPreset = AnimationSpec & {
	readonly name: MotionToken
}

export type AnimationControls = AnimationPlaybackControls

export type AnimationValue<Value = number> = MotionValue<Value>

export type AnimationValueSource<Value> = AnimationValue<AnimationMotionValue<Value>> | Value

export type AnimationStyle<Target extends StyleTarget = StyleTarget> = Partial<{
	readonly [Key in Extract<keyof StyleInput<Target>, string>]: AnimationValueSource<
		StyleInput<Target>[Key]
	>
}>

export type AnimationErrorCode =
	| "animation_clock_invalid_fps"
	| "animation_invalid_style"
	| "animation_motion_integration_failed"

export type AnimationErrorContext = {
	readonly cause?: string
	readonly field?: string
	readonly fps?: number
	readonly target?: StyleTarget
}

export type AnimationError = AppError & {
	readonly code: AnimationErrorCode
	readonly context?: AnimationErrorContext
	readonly module: "animation"
}

export type AnimationResult<Value> = AppResult<Value, AnimationError>

export type AnimationResultAsync<Value> = AppResultAsync<Value, AnimationError>
