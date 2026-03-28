import { describe, expect, test } from "bun:test"
import { createComponentId } from "../../../src/foundation/ids.ts"
import { createRuntime } from "../../../src/runtime/provider/create.ts"
import {
	createPlacementCases,
	createPlacementRefreshCases,
	createRequestResetCases
} from "../../setup/fixtures/runtime/cases.ts"

describe("runtime/placement", () => {
	test.each(createPlacementCases())("$name", ({ anchor, expected, overlay, request, viewport }) => {
		const runtime = createRuntime(
			viewport
				? {
						viewport
					}
				: undefined
		)
		const overlayId = createComponentId("dialog", "test")
		const anchorId = createComponentId("anchor", "test")

		if (anchor) {
			runtime.registerAnchor(anchorId, anchor)
		}

		runtime.registerOverlay(
			overlayId,
			overlay,
			request
				? {
						...request,
						anchorId,
						overlayId
					}
				: undefined
		)

		expect(runtime.syncPlacement(overlayId)).toMatchObject(expected)
	})

	test("resolvePlacement clamps the final coordinate after offset is applied", () => {
		const runtime = createRuntime({
			viewport: {
				height: 10,
				width: 10,
				x: 0,
				y: 0
			}
		})
		const anchorId = createComponentId("anchor", "offset")
		const overlayId = createComponentId("dialog", "offset")
		runtime.registerAnchor(anchorId, {
			height: 2,
			width: 2,
			x: 8,
			y: 8
		})
		runtime.registerOverlay(
			overlayId,
			{
				height: 4,
				width: 4,
				x: 0,
				y: 0
			},
			{
				anchorId,
				offset: 10,
				overlayId,
				side: "bottom"
			}
		)

		expect(runtime.syncPlacement(overlayId)).toMatchObject({
			clamped: true,
			x: 6,
			y: 6
		})
	})

	test.each(createPlacementRefreshCases())("$name", ({ after, arrange, before, mutate, name }) => {
		const runtime = createRuntime()
		const anchorId = createComponentId("anchor", name)
		const overlayId = createComponentId("dialog", name)

		arrange(runtime, {
			anchorId,
			overlayId
		})

		expect(runtime.overlayStore.getSnapshot().placements[overlayId]).toMatchObject(before)

		mutate(runtime, {
			anchorId,
			overlayId
		})

		expect(runtime.overlayStore.getSnapshot().placements[overlayId]).toMatchObject(after)
	})

	test.each(createRequestResetCases())("$name", ({ expected }) => {
		const runtime = createRuntime()
		const anchorId = createComponentId("anchor", "center-reset")
		const overlayId = createComponentId("dialog", "center-reset")

		runtime.registerAnchor(anchorId, {
			height: 1,
			width: 4,
			x: 2,
			y: 2
		})
		runtime.registerOverlay(
			overlayId,
			{
				height: 4,
				width: 6,
				x: 0,
				y: 0
			},
			{
				anchorId,
				overlayId,
				side: "bottom"
			}
		)
		runtime.registerOverlay(overlayId, {
			height: 4,
			width: 6,
			x: 0,
			y: 0
		})

		expect(runtime.overlayStore.getSnapshot().requests[overlayId]).toBeUndefined()
		expect(runtime.overlayStore.getSnapshot().placements[overlayId]).toMatchObject(expected)
	})
})
