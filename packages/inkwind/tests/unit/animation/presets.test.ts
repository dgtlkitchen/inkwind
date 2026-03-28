import { describe, expect, mock, test } from "bun:test"
import { animationPresets } from "../../../src/animation/presets/registry.ts"
import { createAnimatedStyleStore } from "../../../src/animation/render/store.ts"
import { createAnimationValue } from "../../../src/animation/values/create.ts"
import { defaultTheme } from "../../../src/tokens/registry.ts"
import {
	createAnimatedStyleStoreCases,
	createAnimationPresetCases
} from "../../setup/fixtures/animation/presets.ts"

describe("animation/presets", () => {
	test.each(createAnimationPresetCases())("$name", ({ preset }) => {
		expect(animationPresets[preset]).toMatchObject({
			...defaultTheme.motion[preset],
			name: preset
		})
	})

	test.each(createAnimatedStyleStoreCases())("$name", ({
		initial,
		nextDiscrete,
		nextEquivalent
	}) => {
		const paddingX = createAnimationValue(initial)
		const listener = mock(() => undefined)
		const store = createAnimatedStyleStore<"box">({
			paddingX
		})
		const unsubscribe = store.subscribe(listener)

		paddingX.set(nextEquivalent)
		expect(listener).not.toHaveBeenCalled()

		paddingX.set(nextDiscrete)
		expect(listener).toHaveBeenCalledTimes(1)
		expect(store.getSnapshot()).toEqual({
			paddingX: 2
		})

		unsubscribe()
		store.cleanup()
	})
})
