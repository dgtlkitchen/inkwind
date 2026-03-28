import { describe, expect, mock, spyOn, test } from "bun:test"
import * as ink from "ink"
import { renderToString } from "ink"
import type { ReactElement } from "react"
import { Checkbox, toggleCheckbox } from "../../../../src/components/forms/checkbox/Checkbox.tsx"
import { runCheckboxToggle } from "../../../../src/components/forms/checkbox/errors.ts"
import { Combobox } from "../../../../src/components/forms/combobox/Combobox.tsx"
import { runComboboxChange } from "../../../../src/components/forms/combobox/errors.ts"
import { Field, FieldGroup } from "../../../../src/components/forms/field/Field.tsx"
import { runInputChange, runInputSubmit } from "../../../../src/components/forms/input/errors.ts"
import { Input } from "../../../../src/components/forms/input/Input.tsx"
import { runRadioGroupChange } from "../../../../src/components/forms/radio-group/errors.ts"
import { RadioGroup } from "../../../../src/components/forms/radio-group/RadioGroup.tsx"
import { runSelectChange } from "../../../../src/components/forms/select/errors.ts"
import { Select } from "../../../../src/components/forms/select/Select.tsx"
import { runSwitchToggle } from "../../../../src/components/forms/switch/errors.ts"
import { Switch, toggleSwitch } from "../../../../src/components/forms/switch/Switch.tsx"
import * as commandModule from "../../../../src/components/navigation/command/Command.tsx"
import { Box } from "../../../../src/primitives/box/Box.tsx"
import { Flex } from "../../../../src/primitives/flex/Flex.tsx"
import { Text } from "../../../../src/primitives/text/Text.tsx"
import { createRuntime } from "../../../../src/runtime/provider/create.ts"
import { InkwindProvider } from "../../../../src/runtime/provider/provider.tsx"
import {
	createFieldCases,
	createFormCallbackCases,
	createFormsCases,
	createRadioGroupInteractionCases,
	createRadioGroupSyncCases,
	createRapidToggleCases,
	createSelectInteractionCases,
	createSelectionRaceCases
} from "../../../setup/fixtures/components/forms/cases.ts"
import { createFailingCallback } from "../../../setup/fixtures/components/shared/callbacks.ts"
import { renderWithRuntime, runWithAct, waitForAsyncWork } from "../../../setup/render.tsx"

type InputHandler = Parameters<typeof ink.useInput>[0]
type FormCallback =
	| ((value: string) => void | Promise<void>)
	| ((checked: boolean) => void | Promise<void>)
type BoundaryStep = {
	readonly input: string
	readonly key: Parameters<InputHandler>[1]
}
type FormCase = ReturnType<typeof createFormCallbackCases>[number] & {
	readonly steps?: readonly BoundaryStep[]
}
type FormKind = FormCase["kind"]
type SelectionRaceCase = ReturnType<typeof createSelectionRaceCases>[number]
type ToggleKind = Extract<FormKind, "checkbox" | "switch">

const FORM_CALLBACK_CASES = createFormCallbackCases() as FormCase[]

const RADIO_ITEMS = [
	{
		id: "system",
		label: "System"
	},
	{
		id: "dark",
		label: "Dark"
	}
] as const
const SELECT_OPTIONS = [
	{
		id: "system",
		label: "System"
	},
	{
		id: "dark",
		label: "Dark"
	}
] as const
const COMBOBOX_OPTIONS = [
	{
		id: "build",
		keywords: [
			"bundle"
		],
		label: "Build"
	},
	{
		id: "deploy",
		label: "Deploy"
	}
] as const

function createFailingFormCallback(mode: FormCase["mode"]) {
	return createFailingCallback(mode, "form callback failed")
}

function renderInteractiveNode(kind: FormKind, callback: FormCallback) {
	if (kind === "input-change") {
		return (
			<Input
				onChange={callback as (value: string) => void}
				placeholder="Type a command"
			/>
		)
	}

	if (kind === "input-submit") {
		return (
			<Input
				defaultValue="next"
				onSubmit={callback as (value: string) => void}
			/>
		)
	}

	if (kind === "checkbox") {
		return <Checkbox onToggle={callback as (checked: boolean) => void}>Notifications</Checkbox>
	}

	if (kind === "radio-group") {
		return (
			<RadioGroup
				defaultValue="system"
				items={RADIO_ITEMS}
				onChange={callback as (id: string) => void}
			/>
		)
	}

	if (kind === "select") {
		return (
			<Select
				defaultValue="system"
				onChange={callback as (id: string) => void}
				options={SELECT_OPTIONS}
			/>
		)
	}

	if (kind === "combobox") {
		return (
			<Combobox
				onChange={callback as (id: string) => void}
				options={COMBOBOX_OPTIONS}
			/>
		)
	}

	return <Switch onToggle={callback as (checked: boolean) => void}>Verbose Mode</Switch>
}

function resolveBoundarySteps({
	input,
	key,
	steps
}: Pick<FormCase, "input" | "key"> & {
	readonly steps?: readonly BoundaryStep[]
}) {
	return (
		steps ?? [
			{
				input,
				key: key as Parameters<InputHandler>[1]
			}
		]
	)
}

async function runMountedBoundary(
	kind: FormKind,
	callback: FormCallback,
	steps: readonly BoundaryStep[]
) {
	let inputHandler: InputHandler | undefined

	spyOn(ink, "useInput").mockImplementation((handler, options) => {
		if (options?.isActive) {
			inputHandler = handler
		}
	})
	const harness = await renderWithRuntime(renderInteractiveNode(kind, callback))

	try {
		if (!inputHandler) {
			throw new Error(`Expected ${kind} to register one active input handler.`)
		}

		await waitForAsyncWork()
		if (kind === "radio-group" || kind === "select" || kind === "combobox") {
			await waitForAsyncWork()
		}

		for (const step of steps) {
			await runWithAct(() => inputHandler?.(step.input, step.key))
			if (kind === "radio-group" || kind === "select" || kind === "combobox") {
				await waitForAsyncWork()
			}
		}
	} finally {
		await harness.cleanup()
	}
}

function assertToggleBoundary(kind: ToggleKind, callback: FormCallback) {
	const setInternalChecked = mock()

	if (kind === "checkbox") {
		toggleCheckbox({
			checked: undefined,
			nextValue: true,
			onToggle: callback as (checked: boolean) => void,
			setInternalChecked
		})
	} else {
		toggleSwitch({
			checked: undefined,
			nextValue: true,
			onToggle: callback as (checked: boolean) => void,
			setInternalChecked
		})
	}

	if (setInternalChecked.mock.calls.length > 0) {
		throw new Error(`Expected ${kind} to keep uncontrolled state unchanged after a failed toggle.`)
	}
}

function registerRapidToggleInteractionCases() {
	test.each(createRapidToggleCases())("$name", async ({
		controlled,
		expectedRequestedValues,
		kind,
		settleOrder,
		settleResults
	}) => {
		const requestedValues: boolean[] = []
		let inputHandler: InputHandler | undefined
		const pendingSettlers: Array<{
			readonly reject: (error?: unknown) => void
			readonly resolve: () => void
		}> = []
		const onToggle = (checked: boolean) => {
			requestedValues.push(checked)
			return new Promise<void>((resolve, reject) => {
				pendingSettlers.push({
					reject,
					resolve
				})
			})
		}

		spyOn(ink, "useInput").mockImplementation((handler, options) => {
			if (options?.isActive) {
				inputHandler = handler
			}
		})
		spyOn(process.stderr, "write").mockImplementation(() => true)
		const harness = await renderWithRuntime(
			kind === "checkbox" ? (
				<Checkbox
					checked={controlled ? false : undefined}
					onToggle={onToggle}>
					Notifications
				</Checkbox>
			) : (
				<Switch
					checked={controlled ? false : undefined}
					onToggle={onToggle}>
					Verbose Mode
				</Switch>
			)
		)

		try {
			expect(inputHandler).toBeDefined()
			await runWithAct(() => inputHandler?.(" ", {} as Parameters<InputHandler>[1]))
			await runWithAct(() => inputHandler?.(" ", {} as Parameters<InputHandler>[1]))

			expect(requestedValues).toEqual([
				true,
				false
			])

			for (const index of settleOrder) {
				const settle = pendingSettlers[index]
				if (settleResults[index] === "reject") {
					await runWithAct(() => settle?.reject(new Error("toggle failed")))
				} else {
					await runWithAct(() => settle?.resolve())
				}
			}
			await runWithAct(() => inputHandler?.(" ", {} as Parameters<InputHandler>[1]))

			expect(requestedValues).toEqual(expectedRequestedValues)

			await runWithAct(() => pendingSettlers[2]?.resolve())
		} finally {
			await harness.cleanup()
			mock.restore()
		}
	})
}

function registerRadioGroupInteractionCases() {
	test.each(createRadioGroupInteractionCases())("$name", async ({
		controlled,
		expectedCalls,
		syncValueAfterCommit
	}) => {
		const onChange = mock()
		let inputHandler: InputHandler | undefined

		spyOn(ink, "useInput").mockImplementation((handler, options) => {
			if (options?.isActive) {
				inputHandler = handler
			}
		})
		const createNode = (value?: string) => (
			<RadioGroup
				defaultValue="system"
				items={RADIO_ITEMS}
				onChange={onChange}
				value={controlled ? value : undefined}
			/>
		)
		const harness = await renderWithRuntime(createNode(controlled ? "system" : undefined))

		try {
			expect(inputHandler).toBeDefined()
			await waitForAsyncWork()
			await waitForAsyncWork()
			await runWithAct(() =>
				inputHandler?.("", {
					downArrow: true
				} as Parameters<InputHandler>[1])
			)
			await waitForAsyncWork()
			await runWithAct(() =>
				inputHandler?.("", {
					return: true
				} as Parameters<InputHandler>[1])
			)
			await waitForAsyncWork()
			if (controlled && syncValueAfterCommit) {
				await harness.rerender(
					<InkwindProvider>{createNode(syncValueAfterCommit)}</InkwindProvider>
				)
				await waitForAsyncWork()
			}

			expect(onChange).toHaveBeenCalledTimes(expectedCalls)
			expect(onChange).toHaveBeenCalledWith("dark")
		} finally {
			await harness.cleanup()
			mock.restore()
		}
	})
}

function registerRadioGroupSyncCases() {
	test.each(createRadioGroupSyncCases())("$name", async ({ expectedCalls, nextValue }) => {
		const onChange = mock()
		const createNode = (value: string) => (
			<RadioGroup
				defaultValue="system"
				items={RADIO_ITEMS}
				onChange={onChange}
				value={value}
			/>
		)
		const harness = await renderWithRuntime(createNode("system"))

		try {
			await waitForAsyncWork()
			await waitForAsyncWork()
			await harness.rerender(<InkwindProvider>{createNode(nextValue)}</InkwindProvider>)
			await waitForAsyncWork()

			expect(onChange).toHaveBeenCalledTimes(expectedCalls)
		} finally {
			await harness.cleanup()
			mock.restore()
		}
	})
}

function registerSelectInteractionCases() {
	test.each(createSelectInteractionCases())("$name", async ({
		controlled,
		expectedCalls,
		expectedSelectedId,
		syncedValue
	}) => {
		const runtime = createRuntime()
		const onChange = mock()
		let inputHandler: InputHandler | undefined

		spyOn(ink, "useInput").mockImplementation((handler, options) => {
			if (options?.isActive) {
				inputHandler = handler
			}
		})
		const createNode = (value?: string) => (
			<Select
				defaultValue="system"
				onChange={onChange}
				options={SELECT_OPTIONS}
				value={controlled ? value : undefined}
			/>
		)
		const harness = await renderWithRuntime(createNode(controlled ? "system" : undefined), runtime)

		try {
			expect(inputHandler).toBeDefined()
			await waitForAsyncWork()
			await waitForAsyncWork()
			await runWithAct(() =>
				inputHandler?.("", {
					downArrow: true
				} as Parameters<InputHandler>[1])
			)
			await waitForAsyncWork()
			await runWithAct(() =>
				inputHandler?.("", {
					downArrow: true
				} as Parameters<InputHandler>[1])
			)
			await waitForAsyncWork()
			await runWithAct(() =>
				inputHandler?.("", {
					return: true
				} as Parameters<InputHandler>[1])
			)
			await waitForAsyncWork()
			if (controlled && syncedValue) {
				await harness.rerender(
					<InkwindProvider runtime={runtime}>{createNode(syncedValue)}</InkwindProvider>
				)
				await waitForAsyncWork()
			}

			expect(onChange.mock.calls.map(([id]) => id)).toEqual([
				...expectedCalls
			])
			expect(
				Object.values(runtime.interactionStore.getSnapshot().collections)[0]?.selection?.selectedId
			).toBe(expectedSelectedId)
		} finally {
			await harness.cleanup()
			mock.restore()
		}
	})
}

function createDeferred<T>() {
	let resolve!: (value: T | PromiseLike<T>) => void
	let reject!: (reason?: unknown) => void
	const promise = new Promise<T>((nextResolve, nextReject) => {
		resolve = nextResolve
		reject = nextReject
	})

	return {
		promise,
		reject,
		resolve
	}
}

function readSelectedId(runtime: ReturnType<typeof createRuntime>) {
	return Object.values(runtime.interactionStore.getSnapshot().collections)[0]?.selection?.selectedId
}

function createKeyState(key: Partial<Parameters<InputHandler>[1]> = {}) {
	return key as Parameters<InputHandler>[1]
}

function resolveSelectionRaceSteps(kind: SelectionRaceCase["kind"]): readonly BoundaryStep[] {
	if (kind === "select") {
		return [
			{
				input: "",
				key: createKeyState({
					downArrow: true
				})
			},
			{
				input: "",
				key: createKeyState({
					downArrow: true
				})
			},
			{
				input: "",
				key: createKeyState({
					return: true
				})
			},
			{
				input: "",
				key: createKeyState({
					downArrow: true
				})
			},
			{
				input: "",
				key: createKeyState({
					upArrow: true
				})
			},
			{
				input: "",
				key: createKeyState({
					return: true
				})
			}
		]
	}

	return [
		{
			input: "b",
			key: createKeyState()
		},
		{
			input: "",
			key: createKeyState({
				return: true
			})
		},
		{
			input: "",
			key: createKeyState({
				backspace: true
			})
		},
		{
			input: "dep",
			key: createKeyState()
		},
		{
			input: "",
			key: createKeyState({
				return: true
			})
		}
	]
}

function registerSelectionRaceCases() {
	test.each(createSelectionRaceCases())("$name", async ({
		expectedCalls,
		expectedQuery,
		expectedSelectedId,
		kind,
		settleOrder,
		settleResults
	}) => {
		const runtime = createRuntime()
		const pendingSettlers = [
			createDeferred<void>(),
			createDeferred<void>()
		]
		let requestIndex = 0
		const onChange = mock((_id: string) => {
			const pending = pendingSettlers[requestIndex]
			requestIndex += 1
			return pending?.promise
		})
		let inputHandlers: InputHandler[] = []
		let latestCommandProps: Parameters<typeof commandModule.Command>[0] | undefined

		spyOn(process.stderr, "write").mockImplementation(() => true)
		if (kind === "combobox") {
			spyOn(commandModule, "Command").mockImplementation((props) => {
				latestCommandProps = props
				return <Box />
			})
		} else {
			spyOn(ink, "useInput").mockImplementation((handler, options) => {
				if (options?.isActive) {
					inputHandlers = [
						handler
					]
				}
			})
		}
		const harness = await renderWithRuntime(
			kind === "select" ? (
				<Select
					defaultValue="system"
					onChange={onChange}
					options={SELECT_OPTIONS}
				/>
			) : (
				<Combobox
					onChange={onChange}
					options={COMBOBOX_OPTIONS}
				/>
			),
			runtime
		)

		try {
			await waitForAsyncWork()
			await waitForAsyncWork()
			if (kind === "combobox") {
				expect(latestCommandProps).toBeDefined()
				await runWithAct(() =>
					latestCommandProps?.onSelect?.({
						id: "build",
						label: "Build"
					})
				)
				await runWithAct(() =>
					latestCommandProps?.onSelect?.({
						id: "deploy",
						label: "Deploy"
					})
				)
			} else {
				expect(inputHandlers.length).toBeGreaterThan(0)

				for (const step of resolveSelectionRaceSteps(kind)) {
					await runWithAct(() => {
						for (const handler of inputHandlers) {
							handler(step.input, step.key)
						}
					})
					await waitForAsyncWork()
				}
			}

			expect(onChange.mock.calls.map(([id]) => id)).toEqual([
				...expectedCalls
			])

			for (const index of settleOrder) {
				if (settleResults[index] === "reject") {
					await runWithAct(() => pendingSettlers[index]?.reject(new Error("selection failed")))
				} else {
					await runWithAct(() => pendingSettlers[index]?.resolve())
				}
				await waitForAsyncWork()
			}

			if (kind === "combobox") {
				expect(latestCommandProps?.query).toBe(expectedQuery)
			} else {
				expect(readSelectedId(runtime)).toBe(expectedSelectedId)
			}
		} finally {
			await harness.cleanup()
			mock.restore()
		}
	})
}

describe("components/forms/render", () => {
	test.each(createFormsCases())("$name", ({ placeholder }) => {
		const output = renderToString(
			<InkwindProvider>
				<Input placeholder={placeholder} />
				<Checkbox>Notifications</Checkbox>
				<Switch>Verbose Mode</Switch>
			</InkwindProvider>
		)

		expect(output).toContain(placeholder)
		expect(output).toContain("Notifications")
		expect(output).toContain("Verbose Mode")
	})

	test("Checkbox and Switch accept non-text labels without nesting them in Text", () => {
		const output = renderToString(
			<InkwindProvider>
				<Checkbox>
					<Box>
						<Text>Notifications</Text>
					</Box>
				</Checkbox>
				<Switch>
					<Box>
						<Text>Verbose Mode</Text>
					</Box>
				</Switch>
			</InkwindProvider>
		)

		expect(output).toContain("Notifications")
		expect(output).toContain("Verbose Mode")
	})

	test.each(createFieldCases())("$name", ({ expectedLayout, orientation }) => {
		const field = Field({
			children: <Input placeholder="Type a command" />,
			description: "Describe the command",
			error: "Command required",
			label: "Command",
			orientation
		}) as ReactElement

		expect(field.type).toBe(expectedLayout === "flex" ? Flex : FieldGroup)
	})
})

describe("components/forms/errors", () => {
	test.each(FORM_CALLBACK_CASES)("$name", async ({ code, kind, mode }) => {
		if (kind === "input-change") {
			expect(
				(await runInputChange(createFailingFormCallback(mode), "next"))._unsafeUnwrapErr().code
			).toBe(code)
			return
		}

		if (kind === "input-submit") {
			expect(
				(await runInputSubmit(createFailingFormCallback(mode), "next"))._unsafeUnwrapErr().code
			).toBe(code)
			return
		}

		if (kind === "checkbox") {
			expect(
				(await runCheckboxToggle(createFailingFormCallback(mode), true))._unsafeUnwrapErr().code
			).toBe(code)
			return
		}

		if (kind === "radio-group") {
			expect(
				(
					await runRadioGroupChange(createFailingFormCallback(mode) as (id: string) => void, "dark")
				)._unsafeUnwrapErr().code
			).toBe(code)
			return
		}

		if (kind === "select") {
			expect(
				(
					await runSelectChange(createFailingFormCallback(mode) as (id: string) => void, "dark")
				)._unsafeUnwrapErr().code
			).toBe(code)
			return
		}

		if (kind === "combobox") {
			expect(
				(
					await runComboboxChange(createFailingFormCallback(mode) as (id: string) => void, "build")
				)._unsafeUnwrapErr().code
			).toBe(code)
			return
		}

		expect(
			(await runSwitchToggle(createFailingFormCallback(mode), true))._unsafeUnwrapErr().code
		).toBe(code)
	})
})

describe("components/forms/input boundary", () => {
	test.each(FORM_CALLBACK_CASES)("$name at the component boundary", async ({
		code,
		input,
		kind,
		key,
		mode,
		steps
	}) => {
		if (kind !== "input-change" && kind !== "input-submit") {
			return
		}

		const errorSpy = spyOn(process.stderr, "write").mockImplementation(() => true)

		try {
			await runMountedBoundary(
				kind,
				createFailingFormCallback(mode) as FormCallback,
				resolveBoundarySteps({
					input,
					key,
					steps
				})
			)

			expect(errorSpy).toHaveBeenCalledTimes(1)
			expect(String(errorSpy.mock.calls[0]?.[0] ?? "")).toContain(code)
		} finally {
			mock.restore()
		}
	})
})

describe("components/forms/toggle boundary", () => {
	test.each(FORM_CALLBACK_CASES)("$name at the component boundary", async ({
		code,
		input,
		kind,
		key,
		mode,
		steps
	}) => {
		if (kind !== "checkbox" && kind !== "switch") {
			return
		}

		const errorSpy = spyOn(process.stderr, "write").mockImplementation(() => true)
		const callback = createFailingFormCallback(mode) as FormCallback

		try {
			await runMountedBoundary(
				kind,
				callback,
				resolveBoundarySteps({
					input,
					key,
					steps
				})
			)
			assertToggleBoundary(kind, callback)
			await waitForAsyncWork()

			expect(errorSpy).toHaveBeenCalledTimes(2)
			expect(String(errorSpy.mock.calls[0]?.[0] ?? "")).toContain(code)
			expect(String(errorSpy.mock.calls[1]?.[0] ?? "")).toContain(code)
		} finally {
			mock.restore()
		}
	})
})

describe("components/forms/selection boundary", () => {
	test.each(FORM_CALLBACK_CASES)("$name at the component boundary", async ({
		code,
		input,
		kind,
		key,
		mode,
		steps
	}) => {
		if (kind !== "radio-group" && kind !== "select" && kind !== "combobox") {
			return
		}

		const errorSpy = spyOn(process.stderr, "write").mockImplementation(() => true)

		try {
			await runMountedBoundary(
				kind,
				createFailingFormCallback(mode) as FormCallback,
				resolveBoundarySteps({
					input,
					key,
					steps
				})
			)
			await waitForAsyncWork()

			expect(errorSpy).toHaveBeenCalledTimes(1)
			expect(String(errorSpy.mock.calls[0]?.[0] ?? "")).toContain(code)
		} finally {
			mock.restore()
		}
	})
})

describe("components/forms/interactions", () => {
	registerRapidToggleInteractionCases()
	registerRadioGroupInteractionCases()
	registerRadioGroupSyncCases()
	registerSelectInteractionCases()
	registerSelectionRaceCases()
})
