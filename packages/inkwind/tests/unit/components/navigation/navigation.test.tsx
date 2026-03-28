import { describe, expect, mock, spyOn, test } from "bun:test"
import * as ink from "ink"
import { useEffect } from "react"
import { Accordion } from "../../../../src/components/navigation/accordion/Accordion.tsx"
import { runAccordionExpandedChange } from "../../../../src/components/navigation/accordion/errors.ts"
import {
	Command,
	resolveCommandSelectionId
} from "../../../../src/components/navigation/command/Command.tsx"
import {
	runCommandQueryChange,
	runCommandSelect
} from "../../../../src/components/navigation/command/errors.ts"
import { DropdownMenu } from "../../../../src/components/navigation/dropdown-menu/DropdownMenu.tsx"
import {
	runDropdownMenuOpenChange,
	runDropdownMenuSelect
} from "../../../../src/components/navigation/dropdown-menu/errors.ts"
import { runMenubarSelect } from "../../../../src/components/navigation/menubar/errors.ts"
import { Menubar } from "../../../../src/components/navigation/menubar/Menubar.tsx"
import { runSidebarChange } from "../../../../src/components/navigation/sidebar/errors.ts"
import { Sidebar } from "../../../../src/components/navigation/sidebar/Sidebar.tsx"
import { runTabsChange } from "../../../../src/components/navigation/tabs/errors.ts"
import { resolveTabsSelectionId, Tabs } from "../../../../src/components/navigation/tabs/Tabs.tsx"
import { createCollectionId } from "../../../../src/foundation/ids.ts"
import * as focusHooks from "../../../../src/runtime/focus/hooks.ts"
import * as keyboardHooks from "../../../../src/runtime/keyboard/hooks.ts"
import { createRuntime } from "../../../../src/runtime/provider/create.ts"
import { useInkwindRuntime } from "../../../../src/runtime/provider/hooks.ts"
import { InkwindProvider } from "../../../../src/runtime/provider/provider.tsx"
import {
	createCollectionNavigationCases,
	createCommandInputCases,
	createCommandSelectionCases,
	createControlledTabSyncCases,
	createNavigationCases,
	createNavigationErrorCases,
	createNavigationFocusCases,
	createSidebarControlledCases,
	createTabContentCases,
	createTabSelectionCases
} from "../../../setup/fixtures/components/navigation/cases.ts"
import { createFailingCallback } from "../../../setup/fixtures/components/shared/callbacks.ts"
import {
	renderToStringWithAct,
	renderWithRuntime,
	runWithAct,
	waitForAsyncWork
} from "../../../setup/render.tsx"

type InputHandler = Parameters<typeof ink.useInput>[0]
type NavigationErrorCase = ReturnType<typeof createNavigationErrorCases>[number]
type NavigationKind = NavigationErrorCase["kind"]
type NavigationInputStep = {
	readonly input: string
	readonly key: Parameters<InputHandler>[1]
}

function createFailingNavigationCallback(
	mode: ReturnType<typeof createNavigationErrorCases>[number]["mode"]
) {
	return createFailingCallback(mode, "navigation failed")
}

function createCommandNode(onProps: {
	readonly onQueryChange?: (query: string) => void
	readonly onSelect?: (item: { readonly id: string; readonly label: string }) => void
}) {
	return (
		<Command
			items={[
				{
					detail: "Run the package build.",
					id: "build",
					keywords: [
						"compile"
					],
					label: "Build"
				},
				{
					detail: "Ship the release.",
					id: "deploy",
					label: "Deploy"
				}
			]}
			onQueryChange={onProps.onQueryChange}
			onSelect={onProps.onSelect}
		/>
	)
}

function createTabsNode(onChange: (id: string) => void) {
	return (
		<Tabs
			items={[
				{
					content: "One body",
					id: "one",
					label: "One"
				},
				{
					content: "Two body",
					id: "two",
					label: "Two"
				}
			]}
			onChange={onChange}
		/>
	)
}

function createAccordionNode(onExpandedChange: (expandedIds: readonly string[]) => void) {
	return (
		<Accordion
			items={[
				{
					content: "One body",
					id: "one",
					label: "One"
				},
				{
					content: "Two body",
					id: "two",
					label: "Two"
				}
			]}
			onExpandedChange={onExpandedChange}
		/>
	)
}

function createDropdownMenuNode(onProps: {
	readonly defaultOpen?: boolean
	readonly onOpenChange?: (open: boolean) => void
	readonly onSelect?: (id: string) => void
}) {
	return (
		<DropdownMenu
			defaultOpen={onProps.defaultOpen}
			items={[
				{
					description: "Run the package build.",
					id: "build",
					label: "Build"
				}
			]}
			label="Actions"
			onOpenChange={onProps.onOpenChange}
			onSelect={onProps.onSelect}
		/>
	)
}

function createMenubarNode(onSelect: (id: string) => void) {
	return (
		<Menubar
			menus={[
				{
					id: "file",
					items: [
						{
							id: "build",
							label: "Build"
						}
					],
					label: "File"
				}
			]}
			onSelect={onSelect}
		/>
	)
}

function createSidebarNode(onChange: (id: string) => void) {
	return (
		<Sidebar
			items={[
				{
					id: "overview",
					label: "Overview"
				},
				{
					id: "docs",
					label: "Docs"
				}
			]}
			onChange={onChange}
		/>
	)
}

function createNavigationFocusNode(
	kind: ReturnType<typeof createNavigationFocusCases>[number]["kind"]
) {
	if (kind === "accordion") {
		return createAccordionNode(() => undefined)
	}

	if (kind === "dropdown-menu") {
		return createDropdownMenuNode({})
	}

	if (kind === "menubar") {
		return createMenubarNode(() => undefined)
	}

	return createSidebarNode(() => undefined)
}

function getFirstSelectedId(runtime: ReturnType<typeof createRuntime>) {
	return Object.values(runtime.interactionStore.getSnapshot().collections)[0]?.selection.selectedId
}

async function renderNavigationOutput() {
	return await renderToStringWithAct(
		<InkwindProvider>
			<Tabs
				items={[
					{
						content: "Architecture body",
						id: "architecture",
						label: "Architecture"
					}
				]}
			/>
			<Command
				items={[
					{
						detail: "Run the package build.",
						id: "build",
						label: "Build"
					}
				]}
			/>
		</InkwindProvider>
	)
}

async function countInitialTabChanges() {
	let calls = 0
	spyOn(focusHooks, "useRuntimeFocus").mockReturnValue({
		isFocused: true
	} as ReturnType<typeof focusHooks.useRuntimeFocus>)
	const harness = await renderWithRuntime(
		<Tabs
			items={[
				{
					content: "Architecture body",
					id: "architecture",
					label: "Architecture"
				}
			]}
			onChange={() => {
				calls += 1
			}}
		/>
	)

	await waitForAsyncWork()
	await harness.cleanup()

	return calls
}

function CollectionNavigationProbe({
	collectionId,
	orientation
}: {
	readonly collectionId: string
	readonly orientation: "horizontal" | "vertical"
}) {
	const runtime = useInkwindRuntime()

	useEffect(() => {
		runtime.registerCollection(collectionId, [
			{
				id: "one",
				label: "One"
			},
			{
				id: "two",
				label: "Two"
			}
		])
		runtime.setSelection(collectionId, "one")
	}, [
		collectionId,
		runtime
	])

	keyboardHooks.useCollectionNavigation({
		active: true,
		collectionId,
		orientation
	})

	return null
}

async function triggerNavigationBoundary({
	collectionId,
	readInputHandler,
	kind,
	runtime
}: {
	readonly collectionId: string | undefined
	readonly readInputHandler: () => InputHandler | undefined
	readonly kind: NavigationKind
	readonly runtime: ReturnType<typeof createRuntime>
}) {
	const inputSteps = resolveNavigationBoundarySteps(kind)
	if (!inputSteps) {
		await runWithAct(() => runtime.setSelection(collectionId as string, "two"))
		return
	}

	await triggerNavigationInputSequence(readInputHandler, kind, inputSteps)
}

function resolveNavigationBoundarySteps(kind: NavigationKind) {
	switch (kind) {
		case "command-query":
			return [
				{
					input: "b",
					key: {} as Parameters<InputHandler>[1]
				}
			] as const satisfies readonly NavigationInputStep[]
		case "command-select":
		case "accordion":
		case "dropdown-open":
		case "dropdown-select":
		case "sidebar":
			return [
				{
					input: "",
					key: {
						return: true
					} as Parameters<InputHandler>[1]
				}
			] as const satisfies readonly NavigationInputStep[]
		case "menubar-select":
			return [
				{
					input: "",
					key: {
						return: true
					} as Parameters<InputHandler>[1]
				},
				{
					input: "",
					key: {
						return: true
					} as Parameters<InputHandler>[1]
				}
			] as const satisfies readonly NavigationInputStep[]
		default:
			return
	}
}

async function triggerNavigationInputSequence(
	readInputHandler: () => InputHandler | undefined,
	kind: NavigationKind,
	steps: readonly NavigationInputStep[]
) {
	for (const step of steps) {
		const inputHandler = readInputHandler()
		if (!inputHandler) {
			throw new Error(`Expected ${kind} to register one input handler.`)
		}

		await runWithAct(() => inputHandler(step.input, step.key))
		if (kind === "menubar-select") {
			await waitForAsyncWork()
		}
	}
}

function createNavigationBoundaryNode(
	kind: NavigationKind,
	callback: ReturnType<typeof createFailingNavigationCallback>
) {
	if (kind === "tabs") {
		return createTabsNode(callback as (id: string) => void)
	}

	if (kind === "accordion") {
		return createAccordionNode(callback as (expandedIds: readonly string[]) => void)
	}

	if (kind === "dropdown-open") {
		return createDropdownMenuNode({
			onOpenChange: callback as (open: boolean) => void
		})
	}

	if (kind === "dropdown-select") {
		return createDropdownMenuNode({
			defaultOpen: true,
			onSelect: callback as (id: string) => void
		})
	}

	if (kind === "menubar-select") {
		return createMenubarNode(callback as (id: string) => void)
	}

	if (kind === "sidebar") {
		return createSidebarNode(callback as (id: string) => void)
	}

	return createCommandNode({
		onQueryChange: kind === "command-query" ? (callback as (query: string) => void) : undefined,
		onSelect:
			kind === "command-select"
				? (callback as (item: { readonly id: string; readonly label: string }) => void)
				: undefined
	})
}

describe("components/navigation/render", () => {
	test.each(createNavigationCases())("$name", async () => {
		const output = await renderNavigationOutput()

		expect(output).toContain("Architecture")
		expect(output).toContain("Build")
	})

	test("Tabs does not emit onChange during initial registration", async () => {
		expect(await countInitialTabChanges()).toBe(0)
	})

	test("resolveCommandSelectionId reseats selection when the current id disappears", () => {
		expect(
			resolveCommandSelectionId(
				[
					{
						id: "build",
						label: "Build"
					}
				],
				"deploy"
			)
		).toBe("build")
	})
})

describe("components/navigation/error results", () => {
	test.each(createNavigationErrorCases())("$name", async ({ code, kind, mode }) => {
		if (kind === "command-query") {
			expect(
				(
					await runCommandQueryChange(createFailingNavigationCallback(mode), "build")
				)._unsafeUnwrapErr().code
			).toBe(code)
			return
		}

		if (kind === "command-select") {
			expect(
				(
					await runCommandSelect(createFailingNavigationCallback(mode), {
						id: "build",
						label: "Build"
					})
				)._unsafeUnwrapErr().code
			).toBe(code)
			return
		}

		if (kind === "accordion") {
			expect(
				(
					await runAccordionExpandedChange(createFailingNavigationCallback(mode), [
						"one"
					])
				)._unsafeUnwrapErr().code
			).toBe(code)
			return
		}

		if (kind === "dropdown-open") {
			expect(
				(
					await runDropdownMenuOpenChange(
						createFailingNavigationCallback(mode) as (open: boolean) => void,
						true
					)
				)._unsafeUnwrapErr().code
			).toBe(code)
			return
		}

		if (kind === "dropdown-select") {
			expect(
				(
					await runDropdownMenuSelect(
						createFailingNavigationCallback(mode) as (id: string) => void,
						"build"
					)
				)._unsafeUnwrapErr().code
			).toBe(code)
			return
		}

		if (kind === "menubar-select") {
			expect(
				(
					await runMenubarSelect(
						createFailingNavigationCallback(mode) as (id: string) => void,
						"build"
					)
				)._unsafeUnwrapErr().code
			).toBe(code)
			return
		}

		if (kind === "sidebar") {
			expect(
				(
					await runSidebarChange(
						createFailingNavigationCallback(mode) as (id: string) => void,
						"overview"
					)
				)._unsafeUnwrapErr().code
			).toBe(code)
			return
		}

		expect(
			(
				await runTabsChange(createFailingNavigationCallback(mode), "architecture")
			)._unsafeUnwrapErr().code
		).toBe(code)
	})
})

describe("components/navigation/error boundaries", () => {
	test.each(createNavigationErrorCases())("$name at the component boundary", async ({
		code,
		kind,
		mode
	}) => {
		const errorSpy = spyOn(process.stderr, "write").mockImplementation(() => true)
		const callback = createFailingNavigationCallback(mode)
		const runtime = createRuntime()
		let inputHandler: InputHandler | undefined
		let collectionId: string | undefined

		spyOn(focusHooks, "useRuntimeFocus").mockReturnValue({
			isFocused: true
		} as ReturnType<typeof focusHooks.useRuntimeFocus>)
		spyOn(ink, "useInput").mockImplementation((handler, options) => {
			if (options?.isActive) {
				inputHandler = handler
			}
		})
		spyOn(keyboardHooks, "useCollectionNavigation").mockImplementation((options) => {
			collectionId = options.collectionId
		})
		const harness = await renderWithRuntime(
			createNavigationBoundaryNode(kind, callback),
			kind === "tabs" ? runtime : undefined
		)

		try {
			await triggerNavigationBoundary({
				collectionId,
				kind,
				readInputHandler: () => inputHandler,
				runtime
			})

			await waitForAsyncWork()

			expect(errorSpy).toHaveBeenCalledTimes(1)
			expect(String(errorSpy.mock.calls[0]?.[0] ?? "")).toContain(code)
		} finally {
			await harness.cleanup()
			mock.restore()
		}
	})
})

describe("components/navigation/interactions", () => {
	test.each(createNavigationFocusCases())("$name", async ({ kind }) => {
		let inputHandler: InputHandler | undefined

		spyOn(focusHooks, "useRuntimeFocus").mockReturnValue({
			isFocused: false
		} as ReturnType<typeof focusHooks.useRuntimeFocus>)
		spyOn(ink, "useInput").mockImplementation((handler, options) => {
			if (options?.isActive) {
				inputHandler = handler
			}
		})
		const harness = await renderWithRuntime(createNavigationFocusNode(kind))

		try {
			await waitForAsyncWork()

			expect(inputHandler).toBeUndefined()
		} finally {
			await harness.cleanup()
			mock.restore()
		}
	})

	test.each(createCommandSelectionCases())("$name", async ({ expectedSelectedId, query }) => {
		const selectedIds: string[] = []
		let inputHandler: InputHandler | undefined

		spyOn(focusHooks, "useRuntimeFocus").mockReturnValue({
			isFocused: true
		} as ReturnType<typeof focusHooks.useRuntimeFocus>)
		spyOn(ink, "useInput").mockImplementation((handler, options) => {
			if (options?.isActive) {
				inputHandler = handler
			}
		})
		const harness = await renderWithRuntime(
			createCommandNode({
				onSelect: (item) => {
					selectedIds.push(item.id)
				}
			})
		)

		try {
			expect(inputHandler).toBeDefined()
			await runWithAct(() => inputHandler?.(query, {} as Parameters<InputHandler>[1]))
			await runWithAct(() =>
				inputHandler?.("", {
					return: true
				} as Parameters<InputHandler>[1])
			)

			expect(selectedIds).toEqual([
				expectedSelectedId
			])
		} finally {
			await harness.cleanup()
			mock.restore()
		}
	})

	test.each(createCommandInputCases())("$name", async ({ expectedQueryCalls, input, key }) => {
		const queryCalls: string[] = []
		const onSelect = mock()
		let inputHandler: InputHandler | undefined

		spyOn(focusHooks, "useRuntimeFocus").mockReturnValue({
			isFocused: true
		} as ReturnType<typeof focusHooks.useRuntimeFocus>)
		spyOn(ink, "useInput").mockImplementation((handler, options) => {
			if (options?.isActive) {
				inputHandler = handler
			}
		})
		const harness = await renderWithRuntime(
			createCommandNode({
				onQueryChange: (query) => {
					queryCalls.push(query)
				},
				onSelect
			})
		)

		try {
			expect(inputHandler).toBeDefined()
			await runWithAct(() => inputHandler?.(input, key as Parameters<InputHandler>[1]))

			expect(queryCalls).toEqual(expectedQueryCalls)
			expect(onSelect).not.toHaveBeenCalled()
		} finally {
			await harness.cleanup()
			mock.restore()
		}
	})

	test.each(createCollectionNavigationCases())("$name", async ({
		expectedSelectedId,
		key,
		orientation
	}) => {
		const collectionId = createCollectionId("test-navigation", orientation)
		const runtime = createRuntime()
		let inputHandler: InputHandler | undefined

		spyOn(ink, "useInput").mockImplementation((handler, options) => {
			if (options?.isActive) {
				inputHandler = handler
			}
		})
		const harness = await renderWithRuntime(
			<CollectionNavigationProbe
				collectionId={collectionId}
				orientation={orientation}
			/>,
			runtime
		)

		try {
			expect(inputHandler).toBeDefined()
			await waitForAsyncWork()
			await runWithAct(() => inputHandler?.("", key as unknown as Parameters<InputHandler>[1]))

			expect(
				runtime.interactionStore.getSnapshot().collections[collectionId]?.selection.selectedId
			).toBe(expectedSelectedId)
		} finally {
			await harness.cleanup()
			mock.restore()
		}
	})

	test.each(createSidebarControlledCases())("$name", async ({ expectedCalls }) => {
		const onChange = mock()
		let inputHandler: InputHandler | undefined

		spyOn(focusHooks, "useRuntimeFocus").mockReturnValue({
			isFocused: true
		} as ReturnType<typeof focusHooks.useRuntimeFocus>)
		spyOn(ink, "useInput").mockImplementation((handler, options) => {
			if (options?.isActive) {
				inputHandler = handler
			}
		})
		const harness = await renderWithRuntime(
			<Sidebar
				items={[
					{
						id: "overview",
						label: "Overview"
					},
					{
						id: "docs",
						label: "Docs"
					}
				]}
				onChange={onChange}
				value="overview"
			/>
		)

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

			expect(onChange.mock.calls.map(([id]) => id)).toEqual([
				...expectedCalls
			])
		} finally {
			await harness.cleanup()
			mock.restore()
		}
	})
})

describe("components/navigation/tabs", () => {
	test.each(createTabSelectionCases())("$name", async ({
		defaultValue,
		expectedContent,
		expectedSelectedId,
		items
	}) => {
		const runtime = createRuntime()
		const output = await renderToStringWithAct(
			<InkwindProvider runtime={runtime}>
				<Tabs
					defaultValue={defaultValue}
					items={items}
				/>
			</InkwindProvider>
		)

		expect(output).toContain(expectedContent)
		expect(getFirstSelectedId(runtime)).toBe(expectedSelectedId)
		expect(resolveTabsSelectionId(items, defaultValue)).toBe(expectedSelectedId)
	})

	test.each(createTabContentCases())("$name", async ({ expected, items }) => {
		const output = await renderToStringWithAct(
			<InkwindProvider>
				<Tabs items={items} />
			</InkwindProvider>
		)

		expect(output).toContain(expected)
	})

	test.each(createControlledTabSyncCases())("$name", async ({ initialValue, nextValue }) => {
		const onChange = mock()
		const createNode = (value: string) => (
			<Tabs
				items={[
					{
						content: "One body",
						id: "one",
						label: "One"
					},
					{
						content: "Two body",
						id: "two",
						label: "Two"
					}
				]}
				onChange={onChange}
				value={value}
			/>
		)

		spyOn(focusHooks, "useRuntimeFocus").mockReturnValue({
			isFocused: true
		} as ReturnType<typeof focusHooks.useRuntimeFocus>)
		const harness = await renderWithRuntime(createNode(initialValue))

		try {
			await waitForAsyncWork()
			await waitForAsyncWork()
			await harness.rerender(<InkwindProvider>{createNode(nextValue)}</InkwindProvider>)
			await waitForAsyncWork()

			expect(onChange).not.toHaveBeenCalled()
		} finally {
			await harness.cleanup()
			mock.restore()
		}
	})
})
