import { describe, expect, mock, spyOn, test } from "bun:test"
import { Text } from "ink"
import { createElement, Fragment, useEffect } from "react"
import {
	setOwnerRootResolverForTests,
	useInkwindRuntime
} from "../../../src/runtime/provider/hooks.ts"
import { InkwindProvider } from "../../../src/runtime/provider/provider.tsx"
import { createTheme } from "../../../src/tokens/theme.ts"
import {
	createManagedProviderThemeCases,
	createRuntimeHookBoundaryCases
} from "../../setup/fixtures/runtime/provider.ts"
import { renderNode, renderToStringWithAct, waitForAsyncWork } from "../../setup/render.tsx"

type RuntimeHookBoundaryCase = ReturnType<typeof createRuntimeHookBoundaryCases>[number]
type ProviderlessHarness = Awaited<ReturnType<typeof renderProviderlessRuntime>>

function RuntimeCapture({
	onRuntime
}: {
	readonly onRuntime: (runtime: ReturnType<typeof useInkwindRuntime>) => void
}) {
	const runtime = useInkwindRuntime()

	useEffect(() => {
		onRuntime(runtime)
	}, [
		onRuntime,
		runtime
	])

	return createElement(Text, undefined, "runtime capture")
}

function createRuntimeCaptureElement(
	onRuntime: (runtime: ReturnType<typeof useInkwindRuntime>) => void
) {
	return createElement(RuntimeCapture, {
		onRuntime
	})
}

function createRuntimeCapturePairElement(
	onRuntime: (runtime: ReturnType<typeof useInkwindRuntime>) => void
) {
	return createElement(
		Fragment,
		undefined,
		createRuntimeCaptureElement(onRuntime),
		createRuntimeCaptureElement(onRuntime)
	)
}

async function renderManagedProvider(initialTheme: Parameters<typeof createTheme>[0]) {
	let capturedRuntime: ReturnType<typeof useInkwindRuntime> | undefined
	const harness = await renderNode(
		createElement(
			InkwindProvider,
			{
				theme: createTheme(initialTheme)
			},
			createRuntimeCaptureElement((runtime) => {
				capturedRuntime = runtime
			})
		)
	)

	return {
		cleanup: async () => {
			await harness.cleanup()
		},
		getRuntime: () => capturedRuntime,
		rerender: async () => {
			await harness.rerender(
				createElement(
					InkwindProvider,
					undefined,
					createRuntimeCaptureElement((runtime) => {
						capturedRuntime = runtime
					})
				)
			)
		}
	}
}

async function renderProviderlessRuntime() {
	const captured: ReturnType<typeof useInkwindRuntime>[] = []
	const harness = await renderNode(
		createRuntimeCaptureElement((runtime) => {
			captured.push(runtime)
		})
	)

	return {
		captured,
		cleanup: async () => {
			await harness.cleanup()
		},
		rerender: async () => {
			await harness.rerender(
				createRuntimeCaptureElement((runtime) => {
					captured.push(runtime)
				})
			)
		}
	}
}

async function withOwnerLookupMode<T>(
	ownerLookup: RuntimeHookBoundaryCase["ownerLookup"] | undefined,
	action: () => Promise<T>
) {
	if (ownerLookup !== "detached") {
		return action()
	}

	setOwnerRootResolverForTests(() => undefined)

	try {
		return await action()
	} finally {
		setOwnerRootResolverForTests()
	}
}

describe("runtime/provider boundary", () => {
	test.each(createRuntimeHookBoundaryCases())("$name", async ({
		expectedError,
		expectedWarningCount,
		ownerLookup
	}) => {
		const errorSpy = spyOn(process.stderr, "write").mockImplementation(() => true)
		const firstRoot: ReturnType<typeof useInkwindRuntime>[] = []
		const secondRoot: ReturnType<typeof useInkwindRuntime>[] = []
		let detachedFirstRoot: ProviderlessHarness | undefined
		let detachedSecondRoot: ProviderlessHarness | undefined
		let providerlessRoot: ProviderlessHarness | undefined
		let managedRuntime: ReturnType<typeof useInkwindRuntime> | undefined

		try {
			if (ownerLookup === "detached") {
				await withOwnerLookupMode(ownerLookup, async () => {
					detachedFirstRoot = await renderProviderlessRuntime()
					detachedSecondRoot = await renderProviderlessRuntime()
					await renderToStringWithAct(
						<InkwindProvider>
							{createRuntimeCaptureElement((runtime) => {
								managedRuntime = runtime
							})}
						</InkwindProvider>
					)
					await waitForAsyncWork()
					await detachedFirstRoot.rerender()
				})

				expect(detachedFirstRoot?.captured[0]).toBeDefined()
				expect(detachedFirstRoot?.captured[1]).toBeDefined()
				expect(detachedFirstRoot?.captured[0]).toBe(detachedFirstRoot?.captured[1])
				expect(detachedSecondRoot?.captured[0]).toBeDefined()
				expect(detachedSecondRoot?.captured[0]).toBe(detachedFirstRoot?.captured[0])
				expect(detachedSecondRoot?.captured[0]).not.toBe(managedRuntime)
			} else {
				providerlessRoot = await renderProviderlessRuntime()
				await renderToStringWithAct(
					createRuntimeCapturePairElement((runtime) => {
						firstRoot.push(runtime)
					})
				)
				await renderToStringWithAct(
					<InkwindProvider>
						{createRuntimeCaptureElement((runtime) => {
							managedRuntime = runtime
						})}
					</InkwindProvider>
				)
				await renderToStringWithAct(
					createRuntimeCaptureElement((runtime) => {
						secondRoot.push(runtime)
					})
				)
				await waitForAsyncWork()
				await providerlessRoot.rerender()

				expect(firstRoot[0]).toBeDefined()
				expect(firstRoot[1]).toBeDefined()
				expect(firstRoot[0]).toBe(firstRoot[1])
				expect(managedRuntime).toBeDefined()
				expect(secondRoot[0]).toBeDefined()
				expect(providerlessRoot.captured[0]).toBeDefined()
				expect(providerlessRoot.captured[1]).toBeDefined()
				expect(providerlessRoot.captured[0]).toBe(providerlessRoot.captured[1])
				expect(secondRoot[0]).not.toBe(firstRoot[0])
				expect(secondRoot[0]).not.toBe(managedRuntime)
				expect(providerlessRoot.captured[0]).not.toBe(firstRoot[0])
			}

			expect(errorSpy).toHaveBeenCalledTimes(expectedWarningCount)
			expect(errorSpy.mock.calls).toEqual(
				Array.from(
					{
						length: expectedWarningCount
					},
					() => [
						`${expectedError}\n`
					]
				)
			)
		} finally {
			await providerlessRoot?.cleanup()
			await detachedFirstRoot?.cleanup()
			await detachedSecondRoot?.cleanup()
			mock.restore()
		}
	})
})

describe("runtime/provider managed theme", () => {
	test.each(createManagedProviderThemeCases())("$name", async ({ expected, initialTheme }) => {
		const { cleanup, getRuntime, rerender } = await renderManagedProvider(initialTheme)

		try {
			await waitForAsyncWork()
			await rerender()
			await waitForAsyncWork()

			expect(getRuntime()?.themeStore.getSnapshot().placement.anchorGap).toBe(expected.placementSm)
			expect(getRuntime()?.themeStore.getSnapshot().colors.accent).toBe(expected.accent)
		} finally {
			await cleanup()
		}
	})
})
