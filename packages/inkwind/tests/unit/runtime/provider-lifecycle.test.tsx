import { describe, expect, test } from "bun:test"
import { Text } from "ink"
import { createElement } from "react"
import { createRuntime } from "../../../src/runtime/provider/create.ts"
import { InkwindProvider } from "../../../src/runtime/provider/provider.tsx"
import { createTheme } from "../../../src/tokens/theme.ts"
import {
	createProviderRuntimeSwapCases,
	createProviderThemeCases,
	createProviderUnmountCases
} from "../../setup/fixtures/runtime/cases.ts"
import { renderNode, waitForAsyncWork } from "../../setup/render.tsx"

function createProviderProbe(
	runtime: ReturnType<typeof createRuntime>,
	theme: Parameters<typeof createTheme>[0] | undefined,
	label: string
) {
	return createElement(
		InkwindProvider,
		{
			runtime,
			theme: theme ? createTheme(theme) : undefined
		},
		createElement(Text, undefined, label)
	)
}

async function renderProviderProbe(
	runtime: ReturnType<typeof createRuntime>,
	theme: Parameters<typeof createTheme>[0] | undefined,
	label: string
) {
	return await renderNode(createProviderProbe(runtime, theme, label))
}

type ProviderHarness = Awaited<ReturnType<typeof renderProviderProbe>>

async function rerenderProvider(
	app: ProviderHarness,
	element: ReturnType<typeof createProviderProbe>
) {
	await app.rerender(element)
}

async function unmountProvider(app: ProviderHarness) {
	await app.unmount()
}

describe("runtime/provider lifecycle theme sync", () => {
	test.each(createProviderThemeCases())("$name", async ({
		expected,
		initialTheme,
		nextTheme,
		runtimeTheme
	}) => {
		const runtime = createRuntime(
			runtimeTheme
				? {
						theme: createTheme(runtimeTheme)
					}
				: undefined
		)
		const app = await renderProviderProbe(runtime, initialTheme, "theme probe")

		try {
			await waitForAsyncWork()
			await rerenderProvider(app, createProviderProbe(runtime, nextTheme, "theme probe"))
			await waitForAsyncWork()

			expect(runtime.themeStore.getSnapshot().placement.anchorGap).toBe(expected.placementSm)
			expect(runtime.themeStore.getSnapshot().colors.accent).toBe(expected.accent)
		} finally {
			await app.cleanup()
		}
	})
})

describe("runtime/provider lifecycle runtime swap", () => {
	test.each(createProviderRuntimeSwapCases())("$name", async ({
		expected,
		nextTheme,
		previousRuntimeTheme,
		providerTheme,
		runtimeTheme
	}) => {
		const runtimeA = createRuntime({
			theme: createTheme(previousRuntimeTheme)
		})
		const runtimeB = createRuntime({
			theme: createTheme(runtimeTheme)
		})
		const app = await renderProviderProbe(runtimeA, providerTheme, "runtime swap probe")

		try {
			await waitForAsyncWork()
			await rerenderProvider(app, createProviderProbe(runtimeB, nextTheme, "runtime swap probe"))
			await waitForAsyncWork()

			expect(runtimeA.themeStore.getSnapshot().placement.anchorGap).toBe(
				expected.previousRuntime.placementSm
			)
			expect(runtimeA.themeStore.getSnapshot().colors.accent).toBe(expected.previousRuntime.accent)
			expect(runtimeB.themeStore.getSnapshot().placement.anchorGap).toBe(
				expected.nextRuntime.placementSm
			)
			expect(runtimeB.themeStore.getSnapshot().colors.accent).toBe(expected.nextRuntime.accent)
		} finally {
			await app.cleanup()
		}
	})
})

describe("runtime/provider lifecycle unmount", () => {
	test.each(createProviderUnmountCases())("$name", async ({ expected, runtimeTheme, theme }) => {
		const runtime = createRuntime({
			theme: createTheme(runtimeTheme)
		})
		const app = await renderProviderProbe(runtime, theme, "runtime unmount probe")

		try {
			await waitForAsyncWork()
			await unmountProvider(app)

			expect(runtime.themeStore.getSnapshot().placement.anchorGap).toBe(expected.placementSm)
			expect(runtime.themeStore.getSnapshot().colors.accent).toBe(expected.accent)
		} finally {
			await app.cleanup()
		}
	})
})
