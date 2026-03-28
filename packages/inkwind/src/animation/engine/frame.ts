import { ok } from "neverthrow"
import { errAnimation } from "../errors.ts"
import type { AnimationConfig, AnimationResult } from "../types.ts"
import { frameData, frameSteps, MotionGlobalConfig } from "./motion.ts"

const MILLISECONDS_PER_SECOND = 1000
const DEFAULT_MAX_FPS = 30
const DEFAULT_FRAME_DELTA_MS = MILLISECONDS_PER_SECOND / DEFAULT_MAX_FPS
const MIN_MAX_FPS = 1
const MAX_FRAME_DELTA_MS = 1000

let activeMaxFps = DEFAULT_MAX_FPS
let lastTimestamp = 0
let nextHandleId = 1
let timer: Timer | undefined

const activeHandles = new Map<number, number>()

function resolveMaxFps(maxFps: number | undefined): AnimationResult<number> {
	if (maxFps === undefined) {
		return ok(DEFAULT_MAX_FPS)
	}

	if (!Number.isFinite(maxFps) || maxFps < MIN_MAX_FPS) {
		return errAnimation(
			"animation_clock_invalid_fps",
			"Animation maxFps must be a finite number greater than zero.",
			{
				fps: maxFps
			}
		)
	}

	return ok(Math.max(MIN_MAX_FPS, Math.floor(maxFps)))
}

function getRequestedMaxFps() {
	return Math.max(...activeHandles.values())
}

function clearFrameTimer() {
	if (!timer) {
		return
	}

	clearTimeout(timer)
	timer = undefined
}

function scheduleNextFrame() {
	if (activeHandles.size === 0) {
		return
	}

	timer = setTimeout(
		() => {
			timer = undefined

			if (activeHandles.size === 0) {
				return
			}

			const timestamp = performance.now()
			const delta =
				lastTimestamp === 0
					? DEFAULT_FRAME_DELTA_MS
					: Math.max(1, Math.min(timestamp - lastTimestamp, MAX_FRAME_DELTA_MS))

			lastTimestamp = timestamp
			flushAnimationFrame(timestamp, delta)
			scheduleNextFrame()
		},
		Math.max(1, Math.round(MILLISECONDS_PER_SECOND / activeMaxFps))
	)

	timer.unref?.()
}

function syncAnimationClock() {
	if (activeHandles.size === 0) {
		clearFrameTimer()
		activeMaxFps = DEFAULT_MAX_FPS
		lastTimestamp = 0
		MotionGlobalConfig.useManualTiming = false
		return
	}

	const nextMaxFps = getRequestedMaxFps()
	MotionGlobalConfig.useManualTiming = true

	if (nextMaxFps === activeMaxFps && timer) {
		return
	}

	activeMaxFps = nextMaxFps
	lastTimestamp ||= performance.now()
	clearFrameTimer()
	scheduleNextFrame()
}

/**
 * Flushes one Motion frame using inkwind-owned manual timing.
 */
export function flushAnimationFrame(timestamp: number, delta: number) {
	frameData.timestamp = timestamp
	frameData.delta = delta
	frameData.isProcessing = true

	try {
		frameSteps.setup.process(frameData)
		frameSteps.read.process(frameData)
		frameSteps.resolveKeyframes.process(frameData)
		frameSteps.preUpdate.process(frameData)
		frameSteps.update.process(frameData)
		frameSteps.preRender.process(frameData)
		frameSteps.render.process(frameData)
		frameSteps.postRender.process(frameData)
	} finally {
		frameData.isProcessing = false
	}
}

/**
 * Retains the shared animation clock until the returned cleanup is called.
 */
export function retainAnimationClock(config?: AnimationConfig): AnimationResult<() => void> {
	return resolveMaxFps(config?.maxFps).map((maxFps) => {
		const handleId = nextHandleId++
		activeHandles.set(handleId, maxFps)
		syncAnimationClock()

		return () => {
			activeHandles.delete(handleId)
			syncAnimationClock()
		}
	})
}
