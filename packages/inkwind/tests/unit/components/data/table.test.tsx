import { describe, expect, mock, spyOn, test } from "bun:test"
import * as ink from "ink"
import { renderToString } from "ink"
import { runTableSelect } from "../../../../src/components/data/table/errors.ts"
import {
	resolveTableSelectionId,
	submitTableRow,
	Table
} from "../../../../src/components/data/table/Table.tsx"
import {
	runTreeExpandedChange,
	runTreeSelect
} from "../../../../src/components/data/tree/errors.ts"
import { Tree } from "../../../../src/components/data/tree/Tree.tsx"
import * as focusHooks from "../../../../src/runtime/focus/hooks.ts"
import * as keyboardHooks from "../../../../src/runtime/keyboard/hooks.ts"
import { createRuntime } from "../../../../src/runtime/provider/create.ts"
import { InkwindProvider } from "../../../../src/runtime/provider/provider.tsx"
import {
	createTableCases,
	createTableContentCases,
	createTableErrorCases,
	createTableSelectionCases,
	createTreeCases,
	createTreeErrorCases,
	createTreeInteractionCases
} from "../../../setup/fixtures/components/data/cases.ts"
import { createFailingCallback } from "../../../setup/fixtures/components/shared/callbacks.ts"
import { renderWithRuntime, runWithAct, waitForAsyncWork } from "../../../setup/render.tsx"

type InputHandler = Parameters<typeof ink.useInput>[0]

const TABLE_COLUMNS = [
	{
		id: "name",
		label: "Name",
		width: 12
	},
	{
		id: "value",
		label: "Value",
		width: 8
	}
]
const TREE_ITEMS = [
	{
		children: [
			{
				id: "getting-started",
				label: "Getting Started"
			}
		],
		id: "docs",
		label: "Docs"
	}
] as const

function createFailingTableSelect(mode: ReturnType<typeof createTableErrorCases>[number]["mode"]) {
	return createFailingCallback(mode, "table failed")
}

function createFailingTreeCallback(mode: ReturnType<typeof createTreeErrorCases>[number]["mode"]) {
	return createFailingCallback(mode, "tree failed")
}

function getFirstSelectedId(runtime: ReturnType<typeof createRuntime>) {
	return Object.values(runtime.interactionStore.getSnapshot().collections)[0]?.selection.selectedId
}

function getFirstCollectionItemIds(runtime: ReturnType<typeof createRuntime>) {
	return Object.values(runtime.interactionStore.getSnapshot().collections)[0]?.items.map(
		(item) => item.id
	)
}

function renderTableOutput(rows: Parameters<typeof Table>[0]["rows"]) {
	return renderToString(
		<InkwindProvider>
			<Table
				columns={TABLE_COLUMNS}
				rows={rows}
			/>
		</InkwindProvider>
	)
}

function getLoggedTableError(errorSpy: ReturnType<typeof spyOn<typeof process.stderr, "write">>) {
	return String(errorSpy.mock.calls[0]?.[0] ?? "")
}

function registerTableComponentBoundaryCases() {
	test.each(createTableErrorCases())("$name at the component boundary", async ({
		code,
		mode,
		rowId
	}) => {
		const errorSpy = spyOn(process.stderr, "write").mockImplementation(() => true)

		try {
			submitTableRow(
				{
					cells: [
						"Compiler",
						"Ready"
					],
					id: "compiler"
				},
				createFailingTableSelect(mode)
			)
			await new Promise((resolve) => setTimeout(resolve, 0))

			expect(errorSpy).toHaveBeenCalledTimes(1)
			expect(getLoggedTableError(errorSpy)).toContain(code)
			expect(getLoggedTableError(errorSpy)).toContain(rowId)
		} finally {
			mock.restore()
		}
	})
}

function registerMountedTableBoundaryCase() {
	test("Table logs callback failures from the mounted navigation boundary", async () => {
		const errorSpy = spyOn(process.stderr, "write").mockImplementation(() => true)
		let activated = false
		spyOn(focusHooks, "useRuntimeFocus").mockReturnValue({
			isFocused: true
		} as ReturnType<typeof focusHooks.useRuntimeFocus>)
		spyOn(keyboardHooks, "useCollectionNavigation").mockImplementation(({ active, onActivate }) => {
			if (active && !activated) {
				activated = true
				onActivate?.()
			}
		})

		try {
			renderToString(
				<InkwindProvider>
					<Table
						columns={TABLE_COLUMNS}
						onSelect={createFailingTableSelect("sync")}
						rows={[
							{
								cells: [
									"Compiler",
									"Ready"
								],
								id: "compiler"
							}
						]}
					/>
				</InkwindProvider>
			)
			await new Promise((resolve) => setTimeout(resolve, 0))

			expect(errorSpy).toHaveBeenCalledTimes(1)
			expect(getLoggedTableError(errorSpy)).toContain("table_select_failed")
			expect(getLoggedTableError(errorSpy)).toContain("compiler")
		} finally {
			mock.restore()
		}
	})
}

function registerTreeResultCases() {
	test.each(createTreeErrorCases())("$name", async ({ code, kind, mode }) => {
		const result =
			kind === "expand"
				? await runTreeExpandedChange(
						createFailingTreeCallback(mode),
						[
							"docs"
						],
						"docs"
					)
				: await runTreeSelect(createFailingTreeCallback(mode), "getting-started")

		expect(result._unsafeUnwrapErr().code).toBe(code)
	})
}

function registerTreeBoundaryCases() {
	test.each(createTreeErrorCases())("$name at the component boundary", async ({
		code,
		kind,
		mode
	}) => {
		const errorSpy = spyOn(process.stderr, "write").mockImplementation(() => true)
		let inputHandler: InputHandler | undefined

		spyOn(ink, "useInput").mockImplementation((handler, options) => {
			if (options?.isActive) {
				inputHandler = handler
			}
		})
		const harness = await renderWithRuntime(
			<Tree
				defaultExpandedIds={
					kind === "select"
						? [
								"docs"
							]
						: undefined
				}
				items={TREE_ITEMS}
				onExpandedChange={
					kind === "expand"
						? (createFailingTreeCallback(mode) as (expandedIds: readonly string[]) => void)
						: undefined
				}
				onSelect={
					kind === "select" ? (createFailingTreeCallback(mode) as (id: string) => void) : undefined
				}
			/>
		)

		try {
			await waitForAsyncWork()
			await runWithAct(() =>
				inputHandler?.(
					"",
					(kind === "expand"
						? {
								rightArrow: true
							}
						: {
								downArrow: true
							}) as unknown as Parameters<InputHandler>[1]
				)
			)
			if (kind === "select") {
				await runWithAct(() =>
					inputHandler?.("", {
						return: true
					} as Parameters<InputHandler>[1])
				)
			}

			expect(errorSpy).toHaveBeenCalledTimes(1)
			expect(String(errorSpy.mock.calls[0]?.[0] ?? "")).toContain(code)
		} finally {
			await harness.cleanup()
			mock.restore()
		}
	})
}

function registerTreeInteractionCases() {
	test.each(createTreeInteractionCases())("$name", async ({
		callbackMode,
		expectedExpandedIds,
		expectedVisibleIds,
		kind
	}) => {
		const expandedIds: Array<readonly string[]> = []
		const selectedIds: string[] = []
		const errorSpy = spyOn(process.stderr, "write").mockImplementation(() => true)
		let inputHandler: InputHandler | undefined
		let settleExpandedChange:
			| {
					readonly reject: (error: Error) => void
					readonly resolve: () => void
			  }
			| undefined
		const runtime = createRuntime()

		spyOn(ink, "useInput").mockImplementation((handler, options) => {
			if (options?.isActive) {
				inputHandler = handler
			}
		})
		const harness = await renderWithRuntime(
			<Tree
				defaultExpandedIds={
					kind === "select"
						? [
								"docs"
							]
						: undefined
				}
				items={TREE_ITEMS}
				onExpandedChange={(nextExpandedIds) => {
					expandedIds.push(nextExpandedIds)
					if (callbackMode === "async-resolve" || callbackMode === "async-reject") {
						return new Promise<void>((resolve, reject) => {
							settleExpandedChange = {
								reject,
								resolve
							}
						})
					}
				}}
				onSelect={(id) => {
					selectedIds.push(id)
				}}
			/>,
			runtime
		)

		try {
			await waitForAsyncWork()
			if (kind === "expand") {
				await runWithAct(() =>
					inputHandler?.("", {
						rightArrow: true
					} as Parameters<InputHandler>[1])
				)

				expect(expandedIds).toEqual(
					expectedExpandedIds.map((ids) => [
						...ids
					])
				)
				expect(getFirstCollectionItemIds(runtime)).toEqual([
					...expectedVisibleIds
				])
				if (callbackMode === "async-resolve") {
					await runWithAct(() => settleExpandedChange?.resolve())
				}
				if (callbackMode === "async-reject") {
					await runWithAct(() => settleExpandedChange?.reject(new Error("tree expand failed")))
					expect(String(errorSpy.mock.calls[0]?.[0] ?? "")).toContain("tree_expand_failed")
					expect(getFirstCollectionItemIds(runtime)).toEqual([
						...expectedVisibleIds
					])
				}

				return
			}

			await runWithAct(() =>
				inputHandler?.("", {
					downArrow: true
				} as Parameters<InputHandler>[1])
			)
			await runWithAct(() =>
				inputHandler?.("", {
					return: true
				} as Parameters<InputHandler>[1])
			)

			expect(selectedIds).toEqual([
				"getting-started"
			])
		} finally {
			await harness.cleanup()
			mock.restore()
		}
	})
}

describe("components/data/render", () => {
	test.each(createTableCases())("$name", () => {
		const output = renderTableOutput([
			{
				cells: [
					"Compiler",
					"Ready"
				],
				id: "compiler"
			}
		])

		expect(output).toContain("Name")
		expect(output).toContain("Compiler")
	})

	test.each(createTableContentCases())("$name", ({ cells, expected }) => {
		const output = renderToString(
			<InkwindProvider>
				<Table
					columns={TABLE_COLUMNS.slice(0, 1)}
					rows={[
						{
							cells,
							id: "compiler"
						}
					]}
				/>
			</InkwindProvider>
		)

		expect(output).toContain(expected)
	})

	test.each(createTableSelectionCases())("$name", ({
		defaultSelectedId,
		expectedSelectedId,
		rows
	}) => {
		const runtime = createRuntime()
		renderToString(
			<InkwindProvider runtime={runtime}>
				<Table
					columns={TABLE_COLUMNS}
					defaultSelectedId={defaultSelectedId}
					rows={rows}
				/>
			</InkwindProvider>
		)

		expect(getFirstSelectedId(runtime)).toBe(expectedSelectedId)
		expect(resolveTableSelectionId(rows, defaultSelectedId)).toBe(expectedSelectedId)
	})

	test.each(createTreeCases())("$name", ({ defaultExpandedIds, expected }) => {
		const [rootLabel, childLabel] = expected
		const output = renderToString(
			<InkwindProvider>
				<Tree
					defaultExpandedIds={defaultExpandedIds}
					items={TREE_ITEMS}
				/>
			</InkwindProvider>
		)

		expect(output).toContain(rootLabel)
		expect(output).toContain(childLabel)
	})
})

describe("components/data/error results", () => {
	test.each(createTableErrorCases())("$name", async ({ code, mode }) => {
		const result = await runTableSelect(createFailingTableSelect(mode), {
			cells: [],
			id: "compiler"
		})

		expect(result._unsafeUnwrapErr().code).toBe(code)
	})

	registerTreeResultCases()
})

describe("components/data/error boundaries", () => {
	registerTableComponentBoundaryCases()
	registerMountedTableBoundaryCase()
	registerTreeBoundaryCases()
	registerTreeInteractionCases()
})
