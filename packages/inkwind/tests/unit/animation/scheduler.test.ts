import { afterEach, describe, expect, test } from "bun:test"
import { flushAnimationFrame, retainAnimationClock } from "../../../src/animation/engine/frame.ts"
import { MotionGlobalConfig, springValue } from "../../../src/animation/engine/motion.ts"
import { animationPresets } from "../../../src/animation/presets/registry.ts"
import {
	createAnimationClockCases,
	createAnimationClockErrorCases,
	createFrameLoopCases
} from "../../setup/fixtures/animation/scheduler.ts"

const FRAME_DURATION_MS = 16

describe("animation/scheduler", () => {
	afterEach(() => {
		MotionGlobalConfig.useManualTiming = false
	})

	test.each(createFrameLoopCases())("$name", ({ frames, target }) => {
		MotionGlobalConfig.useManualTiming = true
		const value = springValue<number>(0, animationPresets.normal)

		value.set(target)

		for (let frame = 1; frame <= frames; frame += 1) {
			flushAnimationFrame(frame * FRAME_DURATION_MS, FRAME_DURATION_MS)
		}

		expect(value.get()).toBeGreaterThan(0)
		expect(Math.abs(target - value.get())).toBeLessThan(1)
	})

	test.each(createAnimationClockErrorCases())("$name", ({ maxFps }) => {
		const result = retainAnimationClock({
			maxFps
		})

		expect(result.isErr()).toBe(true)
		expect(result._unsafeUnwrapErr().code).toBe("animation_clock_invalid_fps")
	})

	test.each(createAnimationClockCases())("$name", ({ maxFps }) => {
		const result = retainAnimationClock({
			maxFps
		})

		expect(result.isOk()).toBe(true)
		result.match(
			(release) => {
				release()
			},
			() => undefined
		)
	})
})
