import { afterEach, describe, expect, mock, spyOn, test } from "bun:test"
import * as ink from "ink"
import { Box } from "../../../../../src/primitives/box/Box.tsx"
import { Text } from "../../../../../src/primitives/text/Text.tsx"
import {
	Checkbox,
	type CheckboxInputKey,
	shouldToggleCheckboxInput,
	toggleCheckbox
} from "../../../../../src/components/forms/checkbox/Checkbox.tsx"
import { runCheckboxToggle } from "../../../../../src/components/forms/checkbox/errors.ts"
import { flushMicrotasks, renderPlainTui, renderTui } from "../../../../setup/render-tui.tsx"

const createKeyState = (key: Partial<CheckboxInputKey> = {}) => key as CheckboxInputKey

afterEach(() => {
	mock.restore()
})

describe("components/forms/checkbox/render", () => {
	test.each([
		{
			expected: [
				"[ ]",
				"Notifications"
			],
			name: "unchecked text label",
			node: <Checkbox>Notifications</Checkbox>
		},
		{
			expected: [
				"[x]",
				"Notifications"
			],
			name: "controlled checked",
			node: <Checkbox checked>Notifications</Checkbox>
		},
		{
			expected: [
				"[x]",
				"Notifications"
			],
			name: "uncontrolled default checked",
			node: <Checkbox defaultChecked>Notifications</Checkbox>
		},
		{
			expected: [
				"[ ]",
				"Notifications"
			],
			name: "controlled value wins over defaultChecked",
			node: (
				<Checkbox
					checked={false}
					defaultChecked>
					Notifications
				</Checkbox>
			)
		},
		{
			expected: [
				"[ ]",
				"42"
			],
			name: "numeric label",
			node: <Checkbox>{42}</Checkbox>
		}
	])("$name", ({ expected, node }) => {
		const plainOutput = renderPlainTui(node, {
			columns: 40
		})

		for (const fragment of expected) {
			expect(plainOutput).toContain(fragment)
		}

		expect(renderTui(node, {
			columns: 40
		})).toMatchSnapshot()
	})

	test("accepts non-text labels without wrapping them in Text", () => {
		const plainOutput = renderPlainTui(
			<Checkbox>
				<Box>
					<Text>Notifications</Text>
				</Box>
			</Checkbox>,
			{
				columns: 40
			}
		)

		expect(plainOutput).toContain("[ ]")
		expect(plainOutput).toContain("Notifications")
	})

	test("renders without a label", () => {
		const plainOutput = renderPlainTui(<Checkbox />, {
			columns: 20
		})

		expect(plainOutput).toContain("[ ]")
		expect(plainOutput).not.toContain("undefined")
		expect(plainOutput).not.toContain("null")
	})
})

describe("components/forms/checkbox/input wiring", () => {
	test.each([
		{
			expected: true,
			name: "default active",
			props: {}
		},
		{
			expected: false,
			name: "inactive",
			props: {
				active: false
			}
		},
		{
			expected: false,
			name: "disabled",
			props: {
				disabled: true
			}
		}
	])("$name", ({ expected, props }) => {
		const useInputSpy = spyOn(ink, "useInput").mockImplementation(() => undefined)

		renderPlainTui(
			<Checkbox {...props}>Notifications</Checkbox>,
			{
				columns: 40
			}
		)

		expect(useInputSpy).toHaveBeenCalledTimes(1)
		expect(useInputSpy.mock.calls[0]?.[1]).toEqual(
			expect.objectContaining({
				isActive: expected
			})
		)
	})
})

describe("components/forms/checkbox/input predicate", () => {
	test.each([
		{
			expected: true,
			input: " ",
			key: createKeyState(),
			name: "space toggles"
		},
		{
			expected: true,
			input: "",
			key: createKeyState({
				return: true
			}),
			name: "enter toggles"
		},
		{
			expected: false,
			input: "x",
			key: createKeyState(),
			name: "other input is ignored"
		},
		{
			disabled: true,
			expected: false,
			input: " ",
			key: createKeyState(),
			name: "disabled blocks toggling"
		},
		{
			active: false,
			expected: false,
			input: " ",
			key: createKeyState(),
			name: "inactive blocks toggling"
		}
	])("$name", ({ active = true, disabled, expected, input, key }) => {
		expect(shouldToggleCheckboxInput({
			active,
			disabled,
			input,
			key
		})).toBe(expected)
	})
})

describe("components/forms/checkbox/toggleCheckbox", () => {
	test("commits uncontrolled state after a successful toggle", async () => {
		const setInternalChecked = mock()

		toggleCheckbox({
			checked: undefined,
			nextValue: true,
			onToggle: undefined,
			setInternalChecked
		})
		await flushMicrotasks()

		expect(setInternalChecked).toHaveBeenCalledTimes(1)
		expect(setInternalChecked).toHaveBeenCalledWith(true)
	})

	test("does not mutate controlled state after a successful toggle", async () => {
		const setInternalChecked = mock()

		toggleCheckbox({
			checked: false,
			nextValue: true,
			onToggle: undefined,
			setInternalChecked
		})
		await flushMicrotasks()

		expect(setInternalChecked).not.toHaveBeenCalled()
	})

	test("prefers onSuccess over setInternalChecked when provided", async () => {
		const onSuccess = mock()
		const setInternalChecked = mock()

		toggleCheckbox({
			checked: undefined,
			nextValue: true,
			onSuccess,
			onToggle: undefined,
			setInternalChecked
		})
		await flushMicrotasks()

		expect(onSuccess).toHaveBeenCalledTimes(1)
		expect(setInternalChecked).not.toHaveBeenCalled()
	})

	test("reports failures and leaves uncontrolled state unchanged", async () => {
		const errorSpy = spyOn(process.stderr, "write").mockImplementation(() => true)
		const onFailure = mock()
		const setInternalChecked = mock()

		toggleCheckbox({
			checked: undefined,
			nextValue: true,
			onFailure,
			onToggle: () => {
				throw new Error("boom")
			},
			setInternalChecked
		})
		await flushMicrotasks()

		expect(onFailure).toHaveBeenCalledTimes(1)
		expect(setInternalChecked).not.toHaveBeenCalled()
		expect(errorSpy).toHaveBeenCalledTimes(1)
		expect(String(errorSpy.mock.calls[0]?.[0] ?? "")).toContain("checkbox_toggle_failed")
	})
})

describe("components/forms/checkbox/runCheckboxToggle", () => {
	test("returns ok when no onToggle callback is provided", async () => {
		expect((await runCheckboxToggle(undefined, true))._unsafeUnwrap()).toBeUndefined()
	})

	test("maps synchronous callback failures to checkbox errors", async () => {
		const error = (await runCheckboxToggle(() => {
			throw new Error("boom")
		}, true))._unsafeUnwrapErr()

		expect(error.code).toBe("checkbox_toggle_failed")
		expect(error.context).toEqual({
			checked: true
		})
	})

	test("maps async callback failures to checkbox errors", async () => {
		const error = (await runCheckboxToggle(async () => {
			throw new Error("boom")
		}, false))._unsafeUnwrapErr()

		expect(error.code).toBe("checkbox_toggle_failed")
		expect(error.context).toEqual({
			checked: false
		})
	})
})
