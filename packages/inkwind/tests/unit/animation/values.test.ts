import { describe, expect, test } from "bun:test"
import {
	createAnimationValue,
	isAnimationValue,
	resolveAnimationValue
} from "../../../src/animation/values/create.ts"
import {
	createAnimationValueCases,
	createResolvedAnimationCases
} from "../../setup/fixtures/animation/values.ts"

describe("animation/values", () => {
	test.each(createAnimationValueCases())("$name", ({ initial }) => {
		const value = createAnimationValue(initial)

		expect(isAnimationValue(value)).toBe(true)
		expect(value.get()).toBe(initial)
	})

	test.each(createResolvedAnimationCases())("$name", ({ expected, kind, value }) => {
		const input = kind === "motion" ? createAnimationValue(value) : value

		expect(resolveAnimationValue(input)).toBe(expected)
	})
})
