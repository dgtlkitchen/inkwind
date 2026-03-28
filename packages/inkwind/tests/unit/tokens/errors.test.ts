import { describe, expect, test } from "bun:test"
import { createTokenError } from "../../../src/tokens/errors.ts"
import { defaultTheme } from "../../../src/tokens/registry.ts"
import {
	resolveBorderStyleToken,
	resolveButtonTone,
	resolveComponentRole,
	resolveComponentSize,
	resolveComponentState,
	resolveIntentTone,
	resolveMotionRole,
	resolveMotionToken,
	resolvePlacementOffsetToken,
	resolveSpacingAlias,
	resolveSpacingToken,
	resolveSurfaceElevation,
	resolveTextRole
} from "../../../src/tokens/theme.ts"
import {
	createTokenErrorCases,
	createTokenResultCases
} from "../../setup/fixtures/tokens/errors.ts"

type TokenResultCase = ReturnType<typeof createTokenResultCases>[number]

function resolveTokenResult(input: TokenResultCase) {
	switch (input.kind) {
		case "border":
			return resolveBorderStyleToken(defaultTheme, input.border as never)
		case "buttonTone":
			return resolveButtonTone(defaultTheme, input.tone as never)
		case "componentRole":
			return resolveComponentRole(defaultTheme, input.componentRole as never)
		case "componentSize":
			return resolveComponentSize(defaultTheme, input.componentSize as never)
		case "componentState":
			return resolveComponentState(defaultTheme, input.componentState as never)
		case "intent":
			return resolveIntentTone(defaultTheme, input.intent as never)
		case "motion":
			return resolveMotionToken(defaultTheme, input.motion as never)
		case "motionRole":
			return resolveMotionRole(defaultTheme, input.motionRole as never)
		case "placement":
			return resolvePlacementOffsetToken(defaultTheme, input.placement as never)
		case "spacing":
			return resolveSpacingToken(defaultTheme, input.spacingToken as never)
		case "spacingAlias":
			return resolveSpacingAlias(defaultTheme, input.spacingAlias as never)
		case "surfaceElevation":
			return resolveSurfaceElevation(defaultTheme, input.elevation as never)
		case "textRole":
			return resolveTextRole(defaultTheme, input.textRole as never)
		default:
			throw new Error("Unhandled token error case.")
	}
}

describe("tokens/errors", () => {
	test.each(createTokenErrorCases())("$name", ({ code, context, message }) => {
		expect(createTokenError(code, message, context)).toMatchObject({
			code,
			context,
			message,
			module: "tokens"
		})
	})

	test.each(createTokenResultCases())("$name", (testCase) => {
		const { expectedCode } = testCase
		const result = resolveTokenResult(testCase)
		expect(result.isErr()).toBe(true)
		expect(
			result.match(
				() => "",
				(error) => error.code
			)
		).toBe(expectedCode)
	})
})
