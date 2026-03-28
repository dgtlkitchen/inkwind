import { describe, expect, mock, spyOn, test } from "bun:test"
import {
	Dialog,
	dismissDialog,
	renderDialogContent
} from "../../../../src/components/overlays/dialog/Dialog.tsx"
import { runDialogOpenChange } from "../../../../src/components/overlays/dialog/errors.ts"
import { runPopoverOpenChange } from "../../../../src/components/overlays/popover/errors.ts"
import {
	dismissPopover,
	Popover,
	renderPopoverContent
} from "../../../../src/components/overlays/popover/Popover.tsx"
import { renderTooltipContent } from "../../../../src/components/overlays/tooltip/Tooltip.tsx"
import { createComponentId } from "../../../../src/foundation/ids.ts"
import * as focusHooks from "../../../../src/runtime/focus/hooks.ts"
import * as keyboardHooks from "../../../../src/runtime/keyboard/hooks.ts"
import { createRuntime } from "../../../../src/runtime/provider/create.ts"
import { InkwindProvider } from "../../../../src/runtime/provider/provider.tsx"
import {
	createOverlayCases,
	createOverlayContentCases,
	createOverlayDismissCases,
	createOverlayErrorCases,
	createOverlayPlacementCases
} from "../../../setup/fixtures/components/overlays/cases.ts"
import { createFailingCallback } from "../../../setup/fixtures/components/shared/callbacks.ts"
import { renderWithRuntime, waitForAsyncWork } from "../../../setup/render.tsx"

const ANCHOR_RECT = {
	height: 3,
	width: 12,
	x: 4,
	y: 4
} as const
const EDGE_ANCHOR_RECT = {
	height: 3,
	width: 12,
	x: 34,
	y: 18
} as const
const SMALL_VIEWPORT = {
	height: 24,
	width: 40,
	x: 0,
	y: 0
} as const
const LARGE_VIEWPORT = {
	height: 40,
	width: 120,
	x: 0,
	y: 0
} as const
const DIALOG_OVERLAY_RECT = {
	height: 6,
	width: 20,
	x: 0,
	y: 0
} as const
const POPOVER_OVERLAY_RECT = {
	height: 4,
	width: 20,
	x: 0,
	y: 0
} as const

function createFailingOverlayChange(
	mode: ReturnType<typeof createOverlayErrorCases>[number]["mode"]
) {
	return createFailingCallback(mode, "overlay failed")
}

function syncPlacementRect(
	kind: ReturnType<typeof createOverlayPlacementCases>[number]["kind"],
	overlayId: ReturnType<typeof createComponentId>,
	runtime: ReturnType<typeof createRuntime>
) {
	const request = runtime.overlayStore.getSnapshot().requests[overlayId]
	if (!request) {
		throw new Error(`Expected ${kind} to register a placement request before syncing.`)
	}

	runtime.services.overlays.registerOverlay(
		overlayId,
		kind === "dialog" ? DIALOG_OVERLAY_RECT : POPOVER_OVERLAY_RECT,
		request
	)
}

function createOverlayRuntime() {
	const runtime = createRuntime()
	const dialogId = createComponentId("dialog", "test")
	const anchorId = createComponentId("anchor", "test")
	const popoverId = createComponentId("popover", "test")
	const tooltipId = createComponentId("tooltip", "test")

	runtime.registerAnchor(anchorId, ANCHOR_RECT)
	runtime.registerOverlay(
		dialogId,
		{
			height: 6,
			width: 20,
			x: 0,
			y: 0
		},
		{
			overlayId: dialogId
		}
	)
	runtime.registerOverlay(
		popoverId,
		{
			height: 4,
			width: 20,
			x: 0,
			y: 0
		},
		{
			anchorId,
			overlayId: popoverId
		}
	)
	runtime.registerOverlay(
		tooltipId,
		{
			height: 3,
			width: 18,
			x: 0,
			y: 0
		},
		{
			anchorId,
			overlayId: tooltipId
		}
	)
	runtime.setOverlayOpen(dialogId, true)
	runtime.setOverlayOpen(popoverId, true)
	runtime.setOverlayOpen(tooltipId, true)

	return {
		dialogId,
		popoverId,
		runtime,
		tooltipId
	}
}

function createPlacementNode(
	kind: ReturnType<typeof createOverlayPlacementCases>[number]["kind"],
	anchorId: ReturnType<typeof createComponentId>,
	overlayId: ReturnType<typeof createComponentId>,
	open: boolean
) {
	return kind === "dialog" ? (
		<Dialog
			open={open}
			overlayId={overlayId}
			title="Dialog Title">
			Dialog body
		</Dialog>
	) : (
		<Popover
			anchorId={anchorId}
			open={open}
			overlayId={overlayId}>
			Popover body
		</Popover>
	)
}

async function createPlacementHarness(
	kind: ReturnType<typeof createOverlayPlacementCases>[number]["kind"]
) {
	const runtime = createRuntime({
		viewport: SMALL_VIEWPORT
	})
	const overlayId = createComponentId(kind, "reopen")
	const anchorId = createComponentId("anchor", `${kind}-reopen`)
	if (kind === "popover") {
		runtime.registerAnchor(anchorId, EDGE_ANCHOR_RECT)
	}
	const harness = await renderWithRuntime(
		createPlacementNode(kind, anchorId, overlayId, true),
		runtime
	)

	return {
		...harness,
		overlayId,
		rerender: async (open: boolean) => {
			await harness.rerender(
				<InkwindProvider runtime={runtime}>
					{createPlacementNode(kind, anchorId, overlayId, open)}
				</InkwindProvider>
			)
		},
		runtime
	}
}

function resolveOverlayContent(
	kind: ReturnType<typeof createOverlayContentCases>[number]["kind"],
	children: ReturnType<typeof createOverlayContentCases>[number]["children"]
) {
	if (kind === "dialog") {
		return renderDialogContent(children)
	}

	if (kind === "popover") {
		return renderPopoverContent(children)
	}

	return renderTooltipContent(children)
}

function registerOverlayContentCases() {
	test.each(createOverlayContentCases())("$name", ({ children, kind }) => {
		expect(resolveOverlayContent(kind, children)).toBe(children)
	})
}

function registerOverlayErrorResultCases() {
	test.each(createOverlayErrorCases())("$name", async ({ code, kind, mode }) => {
		if (kind === "dialog") {
			expect(
				(await runDialogOpenChange(createFailingOverlayChange(mode), false))._unsafeUnwrapErr().code
			).toBe(code)
			return
		}

		expect(
			(await runPopoverOpenChange(createFailingOverlayChange(mode), false))._unsafeUnwrapErr().code
		).toBe(code)
	})
}

function registerOverlayErrorBoundaryCases() {
	test.each(createOverlayErrorCases())("$name at the component boundary", async ({
		code,
		kind,
		mode
	}) => {
		const errorSpy = spyOn(process.stderr, "write").mockImplementation(() => true)

		try {
			if (kind === "dialog") {
				dismissDialog(createFailingOverlayChange(mode))
			} else {
				dismissPopover(createFailingOverlayChange(mode))
			}
			await waitForAsyncWork()

			expect(errorSpy).toHaveBeenCalledTimes(1)
			expect(String(errorSpy.mock.calls[0]?.[0] ?? "")).toContain(code)
		} finally {
			mock.restore()
		}
	})
}

function registerPopoverDismissCases() {
	test.each(createOverlayDismissCases())("$name", async ({ expectedCalls, focused }) => {
		const onOpenChange = mock()
		const runtime = createRuntime()
		const anchorId = createComponentId("anchor", focused ? "dismiss-focused" : "dismiss-blurred")
		let dismissed = false

		runtime.registerAnchor(anchorId, ANCHOR_RECT)
		spyOn(focusHooks, "useRuntimeFocus").mockReturnValue({
			isFocused: focused
		} as ReturnType<typeof focusHooks.useRuntimeFocus>)
		spyOn(keyboardHooks, "useRuntimePress").mockImplementation(({ active, onIntent }) => {
			if (active && !dismissed) {
				dismissed = true
				onIntent?.("dismiss")
			}
		})
		const harness = await renderWithRuntime(
			<Popover
				anchorId={anchorId}
				onOpenChange={onOpenChange}
				open>
				Popover body
			</Popover>,
			runtime
		)

		try {
			await waitForAsyncWork()

			expect(onOpenChange).toHaveBeenCalledTimes(expectedCalls)
			if (expectedCalls > 0) {
				expect(onOpenChange).toHaveBeenCalledWith(false)
			}
		} finally {
			await harness.cleanup()
			mock.restore()
		}
	})
}

describe("components/overlays", () => {
	test.each(createOverlayCases())("$name", () => {
		const { dialogId, popoverId, runtime, tooltipId } = createOverlayRuntime()
		const overlayState = runtime.overlayStore.getSnapshot()

		expect(overlayState.open[dialogId]).toBe(true)
		expect(overlayState.open[popoverId]).toBe(true)
		expect(overlayState.open[tooltipId]).toBe(true)
		expect(overlayState.placements[dialogId]).toBeDefined()
		expect(overlayState.placements[popoverId]).toBeDefined()
		expect(overlayState.placements[tooltipId]).toBeDefined()
	})

	test.each(createOverlayPlacementCases())("$name", async ({ kind }) => {
		spyOn(focusHooks, "useRuntimeFocus").mockReturnValue({
			isFocused: true
		} as ReturnType<typeof focusHooks.useRuntimeFocus>)
		const { cleanup, overlayId, rerender, runtime } = await createPlacementHarness(kind)

		try {
			await waitForAsyncWork()
			await waitForAsyncWork()
			syncPlacementRect(kind, overlayId, runtime)
			const firstPlacement = runtime.overlayStore.getSnapshot().placements[overlayId]
			await rerender(false)
			expect(runtime.overlayStore.getSnapshot().open[overlayId]).toBe(false)
			runtime.services.geometry.setViewport(LARGE_VIEWPORT)
			await rerender(true)
			await waitForAsyncWork()
			syncPlacementRect(kind, overlayId, runtime)

			const reopenedPlacement = runtime.overlayStore.getSnapshot().placements[overlayId]
			expect(firstPlacement).toBeDefined()
			expect(reopenedPlacement).toBeDefined()
			expect(reopenedPlacement).not.toEqual(firstPlacement)
		} finally {
			await cleanup()
			mock.restore()
		}
	})
})

describe("components/overlays/content", () => {
	registerOverlayContentCases()
	registerOverlayErrorResultCases()
	registerOverlayErrorBoundaryCases()
	registerPopoverDismissCases()
})
