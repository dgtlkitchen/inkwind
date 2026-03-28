import { describe, expect, test } from "bun:test"
import { createAnimationError, errAnimation } from "../../../src/animation/errors.ts"
import { createAnimationErrorCases } from "../../setup/fixtures/animation/errors.ts"

describe("animation/errors", () => {
	test.each(createAnimationErrorCases())("$name", ({ code, context }) => {
		const error = createAnimationError(code, "Animation input failed.", context)
		expect(error).toMatchObject({
			code,
			context,
			message: "Animation input failed.",
			module: "animation"
		})
		expect(errAnimation(code, "Animation input failed.", context)._unsafeUnwrapErr()).toMatchObject(
			{
				code,
				context,
				message: "Animation input failed.",
				module: "animation"
			}
		)
	})
})
