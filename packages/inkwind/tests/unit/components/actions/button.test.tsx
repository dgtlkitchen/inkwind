import { describe, expect, mock, spyOn, test } from "bun:test"
import { renderToString } from "ink"
import {
	Button,
	createButtonStyles,
	isButtonActive
} from "../../../../src/components/actions/button/Button.tsx"
import { runButtonPress } from "../../../../src/components/actions/button/errors.ts"
import {
	ButtonGroup,
	notifyButtonGroupChange
} from "../../../../src/components/actions/button-group/ButtonGroup.tsx"
import {
	runButtonGroupChange,
	runButtonGroupPress
} from "../../../../src/components/actions/button-group/errors.ts"
import {
	runSplitButtonAction,
	runSplitButtonChange
} from "../../../../src/components/actions/split-button/errors.ts"
import {
	commitActionChange,
	SplitButton
} from "../../../../src/components/actions/split-button/SplitButton.tsx"
import { runToggleChange } from "../../../../src/components/actions/toggle/errors.ts"
import { commitToggleChange, Toggle } from "../../../../src/components/actions/toggle/Toggle.tsx"
import * as keyboardHooks from "../../../../src/runtime/keyboard/hooks.ts"
import { InkwindProvider } from "../../../../src/runtime/provider/provider.tsx"
import {
	createButtonCases,
	createButtonContentCases,
	createButtonErrorCases,
	createButtonGroupErrorCases,
	createButtonStyleCases,
	createSplitButtonErrorCases,
	createToggleErrorCases
} from "../../../setup/fixtures/components/actions/cases.ts"
import { createFailingCallback } from "../../../setup/fixtures/components/shared/callbacks.ts"

const BUTTON_GROUP_ITEMS = [
	{
		id: "build",
		label: "Build"
	},
	{
		id: "deploy",
		label: "Deploy"
	}
] as const
const SPLIT_BUTTON_ACTIONS = [
	{
		id: "build",
		label: "Build"
	},
	{
		id: "deploy",
		label: "Deploy"
	}
] as const

function createFailingButtonPress(mode: ReturnType<typeof createButtonErrorCases>[number]["mode"]) {
	return createFailingCallback(mode, "button failed")
}

function createFailingActionCallback(
	mode:
		| ReturnType<typeof createToggleErrorCases>[number]["mode"]
		| ReturnType<typeof createButtonGroupErrorCases>[number]["mode"]
		| ReturnType<typeof createSplitButtonErrorCases>[number]["mode"]
) {
	return createFailingCallback(mode, "action failed")
}

function waitForBoundaryLog() {
	return new Promise((resolve) => setTimeout(resolve, 0))
}

function registerActionResultCases() {
	test.each(createToggleErrorCases())("$name", async ({ code, mode }) => {
		expect(
			(await runToggleChange(createFailingActionCallback(mode), true))._unsafeUnwrapErr().code
		).toBe(code)
	})

	test.each(createButtonGroupErrorCases())("$name", async ({ code, kind, mode }) => {
		const result =
			kind === "change"
				? await runButtonGroupChange(createFailingActionCallback(mode), "deploy")
				: await runButtonGroupPress(createFailingActionCallback(mode), "build")

		expect(result._unsafeUnwrapErr().code).toBe(code)
	})

	test.each(createSplitButtonErrorCases())("$name", async ({ code, kind, mode }) => {
		const result =
			kind === "change"
				? await runSplitButtonChange(createFailingActionCallback(mode), "deploy")
				: await runSplitButtonAction(createFailingActionCallback(mode), "build")

		expect(result._unsafeUnwrapErr().code).toBe(code)
	})
}

function registerActionBoundaryCases() {
	test.each(createToggleErrorCases())("$name at the component boundary", async ({
		code,
		intent,
		mode
	}) => {
		const errorSpy = spyOn(process.stderr, "write").mockImplementation(() => true)
		const setInternalPressed = mock()
		let pressed = false

		spyOn(keyboardHooks, "useRuntimePress").mockImplementation(({ active, onIntent }) => {
			if (active && !pressed) {
				pressed = true
				onIntent(intent)
			}
		})

		try {
			renderToString(
				<InkwindProvider>
					<Toggle onToggle={createFailingActionCallback(mode)}>Feature</Toggle>
				</InkwindProvider>
			)
			await waitForBoundaryLog()
			commitToggleChange({
				nextPressed: true,
				onToggle: createFailingActionCallback(mode),
				pressed: undefined,
				setInternalPressed,
				startTransition: (callback) => {
					callback()
				}
			})
			await waitForBoundaryLog()

			expect(errorSpy).toHaveBeenCalledTimes(2)
			expect(setInternalPressed).not.toHaveBeenCalled()
			expect(String(errorSpy.mock.calls[0]?.[0] ?? "")).toContain(code)
			expect(String(errorSpy.mock.calls[1]?.[0] ?? "")).toContain(code)
		} finally {
			mock.restore()
		}
	})

	test.each(createButtonGroupErrorCases())("$name at the component boundary", async ({
		code,
		intent,
		kind,
		mode
	}) => {
		const errorSpy = spyOn(process.stderr, "write").mockImplementation(() => true)

		try {
			if (kind === "change") {
				notifyButtonGroupChange("deploy", createFailingActionCallback(mode) as (id: string) => void)
				await waitForBoundaryLog()
			} else {
				let pressed = false

				spyOn(keyboardHooks, "useRuntimePress").mockImplementation(({ active, onIntent }) => {
					if (active && !pressed) {
						pressed = true
						onIntent(intent as NonNullable<typeof intent>)
					}
				})
				renderToString(
					<InkwindProvider>
						<ButtonGroup
							defaultValue="build"
							items={BUTTON_GROUP_ITEMS}
							onPress={createFailingActionCallback(mode) as (id: string) => void}
						/>
					</InkwindProvider>
				)
				await waitForBoundaryLog()
			}

			expect(errorSpy).toHaveBeenCalledTimes(1)
			expect(String(errorSpy.mock.calls[0]?.[0] ?? "")).toContain(code)
		} finally {
			mock.restore()
		}
	})

	test.each(createSplitButtonErrorCases())("$name at the component boundary", async ({
		code,
		intent,
		kind,
		mode
	}) => {
		const errorSpy = spyOn(process.stderr, "write").mockImplementation(() => true)

		try {
			if (kind === "change") {
				const setInternalActionId = mock()
				commitActionChange({
					nextActionId: "deploy",
					onChange: createFailingActionCallback(mode) as (id: string) => void,
					setInternalActionId,
					startTransition: (callback) => {
						callback()
					},
					value: undefined
				})
				await waitForBoundaryLog()
				expect(setInternalActionId).not.toHaveBeenCalled()
			} else {
				let pressed = false

				spyOn(keyboardHooks, "useRuntimePress").mockImplementation(({ active, onIntent }) => {
					if (active && !pressed) {
						pressed = true
						onIntent(intent as NonNullable<typeof intent>)
					}
				})
				renderToString(
					<InkwindProvider>
						<SplitButton
							actions={SPLIT_BUTTON_ACTIONS}
							onAction={createFailingActionCallback(mode) as (id: string) => void}
						/>
					</InkwindProvider>
				)
				await waitForBoundaryLog()
			}

			expect(errorSpy).toHaveBeenCalledTimes(1)
			expect(String(errorSpy.mock.calls[0]?.[0] ?? "")).toContain(code)
		} finally {
			mock.restore()
		}
	})
}

describe("components/actions/render content", () => {
	test.each(createButtonCases())("$name", ({ label }) => {
		const output = renderToString(
			<InkwindProvider>
				<Button selected>{label}</Button>
			</InkwindProvider>
		)

		expect(output).toContain(label)
	})

	test.each(createButtonContentCases())("$name", ({ children, expected }) => {
		const output = renderToString(
			<InkwindProvider>
				<Button selected>{children}</Button>
			</InkwindProvider>
		)

		expect(output).toContain(expected)
	})
})

describe("components/actions/render behavior", () => {
	test("Button is active by default when not disabled", () => {
		expect(isButtonActive(false, undefined)).toBe(true)
		expect(isButtonActive(true, undefined)).toBe(false)
	})

	test("Button keeps runtime press handling inactive when disabled", () => {
		const pressSpy = spyOn(keyboardHooks, "useRuntimePress").mockImplementation(() => undefined)
		const onPress = mock()

		try {
			renderToString(
				<InkwindProvider>
					<Button
						disabled
						onPress={onPress}>
						Deploy
					</Button>
				</InkwindProvider>
			)

			expect(pressSpy).toHaveBeenCalledTimes(1)
			expect(pressSpy).toHaveBeenCalledWith(
				expect.objectContaining({
					active: false
				})
			)
			expect(onPress).not.toHaveBeenCalled()
		} finally {
			mock.restore()
		}
	})

	test.each(createButtonStyleCases())("$name", ({ disabled, expected, recipeStyle, selected }) => {
		const styles = createButtonStyles(disabled, recipeStyle, selected, undefined)

		expect(styles.boxStyle).toMatchObject(expected.boxStyle)
		expect(styles.boxStyle).not.toHaveProperty("color")
		expect(styles.textStyle).toMatchObject(expected.textStyle)
	})

	test("Button surfaces styling errors for invalid runtime recipe selections", () => {
		try {
			renderToString(
				<InkwindProvider>
					<Button tone={"ghost" as never}>Broken</Button>
				</InkwindProvider>
			)
		} catch (error) {
			expect(error).toMatchObject({
				code: "styling_unsupported_recipe_state",
				module: "styling"
			})
			return
		}

		throw new Error("Expected Button to throw for invalid runtime recipe selections.")
	})
})

describe("components/actions/errors", () => {
	test.each(createButtonErrorCases())("$name", async ({ code, mode }) => {
		const result = await runButtonPress(createFailingButtonPress(mode))

		expect(result._unsafeUnwrapErr().code).toBe(code)
	})

	registerActionResultCases()

	test.each(createButtonErrorCases())("$name at the component boundary", async ({
		code,
		intent,
		mode
	}) => {
		const errorSpy = spyOn(process.stderr, "write").mockImplementation(() => true)
		const pressSpy = spyOn(keyboardHooks, "useRuntimePress").mockImplementation(
			({ active, onIntent }) => {
				if (active) {
					onIntent(intent)
				}
			}
		)

		try {
			renderToString(
				<InkwindProvider>
					<Button onPress={createFailingButtonPress(mode)}>Deploy</Button>
				</InkwindProvider>
			)
			await waitForBoundaryLog()

			expect(pressSpy).toHaveBeenCalledTimes(1)
			expect(errorSpy).toHaveBeenCalledTimes(1)
			expect(String(errorSpy.mock.calls[0]?.[0] ?? "")).toContain(code)
		} finally {
			mock.restore()
		}
	})

	registerActionBoundaryCases()
})
