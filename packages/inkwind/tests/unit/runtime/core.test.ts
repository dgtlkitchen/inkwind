import { describe, expect, mock, spyOn, test } from "bun:test"
import { createRuntime } from "../../../src/runtime/provider/create.ts"
import { resolveRuntimeContext } from "../../../src/runtime/provider/hooks.ts"
import { createRuntimeBoundaryCases } from "../../setup/fixtures/runtime/boundaries.ts"
import { createRuntimeCollectionConflictCases } from "../../setup/fixtures/runtime/cases.ts"

describe("runtime/core", () => {
	test("moveSelection advances through registered items", () => {
		const runtime = createRuntime()
		runtime.registerCollection("tabs:overview", [
			{
				id: "a"
			},
			{
				disabled: true,
				id: "b"
			},
			{
				id: "c"
			}
		])

		expect(runtime.moveSelection("tabs:overview", 1)).toBe("c")
	})

	test.each(createRuntimeBoundaryCases())("$name", ({ expectedCode, runtime }) => {
		expect(resolveRuntimeContext(runtime)._unsafeUnwrapErr().code).toBe(expectedCode)
	})

	test.each(createRuntimeCollectionConflictCases())("$name", ({
		collectionId,
		expectedCode,
		items
	}) => {
		const runtime = createRuntime()
		const errorSpy = spyOn(process.stderr, "write").mockImplementation(() => true)

		try {
			runtime.registerCollection(collectionId, items)

			expect(errorSpy).toHaveBeenCalledTimes(1)
			expect(String(errorSpy.mock.calls[0]?.[0] ?? "")).toContain(expectedCode)
			expect(runtime.interactionStore.getSnapshot().collections[collectionId]).toBeUndefined()
		} finally {
			mock.restore()
		}
	})

	test("registerCollection reseats a missing or disabled selection to the next enabled item", () => {
		const runtime = createRuntime()
		runtime.registerCollection("tabs:overview", [
			{
				id: "a"
			},
			{
				id: "b"
			}
		])
		runtime.setSelection("tabs:overview", "b")
		runtime.registerCollection("tabs:overview", [
			{
				id: "a"
			},
			{
				disabled: true,
				id: "b"
			},
			{
				id: "c"
			}
		])

		expect(
			runtime.interactionStore.getSnapshot().collections["tabs:overview"]?.selection.selectedId
		).toBe("c")
	})

	test("focus registration keeps duplicate mounts alive until the last unregister", () => {
		const runtime = createRuntime()

		expect(
			runtime.services.focus
				.register({
					active: true,
					id: "dup"
				})
				._unsafeUnwrap().mounts
		).toBe(1)
		expect(
			runtime.services.focus
				.register({
					active: true,
					id: "dup"
				})
				._unsafeUnwrap().mounts
		).toBe(2)

		runtime.services.focus.unregister("dup")
		expect(runtime.interactionStore.getSnapshot().focus.nodes.dup?.mounts).toBe(1)
		runtime.services.focus.unregister("dup")
		expect(runtime.interactionStore.getSnapshot().focus.nodes.dup).toBeUndefined()
	})
})
