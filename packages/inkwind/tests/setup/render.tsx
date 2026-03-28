import { PassThrough } from "node:stream"
import { type RenderOptions, render, renderToString } from "ink"
import { act, type ReactNode } from "react"
import { InkwindProvider } from "../../src/runtime/provider/provider.tsx"
import type { Runtime } from "../../src/runtime/types.ts"

type TestInput = PassThrough &
	NodeJS.ReadStream & {
		ref: () => TestInput
		setRawMode: (_enabled: boolean) => TestInput
		unref: () => TestInput
	}

function createTestInput(): TestInput {
	const stdin = new PassThrough() as TestInput

	Object.defineProperty(stdin, "isTTY", {
		configurable: true,
		value: true
	})
	stdin.ref = () => stdin
	stdin.setRawMode = () => stdin
	stdin.unref = () => stdin

	return stdin
}

function wait(delay = 0) {
	return new Promise((resolve) => setTimeout(resolve, delay))
}

async function settle(delay = 0) {
	await wait(delay)
	await wait()
}

async function createConcurrentApp(
	node: ReactNode,
	options: Omit<RenderOptions, "concurrent"> = {}
) {
	let output = ""
	let cleaned = false
	const stdin = createTestInput()
	const stdout = new PassThrough()
	const stderr = new PassThrough()

	stdout.on("data", (chunk) => {
		output += chunk.toString()
	})

	let rawApp!: ReturnType<typeof render>
	await act(async () => {
		rawApp = render(node, {
			concurrent: true,
			exitOnCtrlC: false,
			patchConsole: false,
			stderr: stderr as unknown as NodeJS.WriteStream,
			stdin,
			stdout: stdout as unknown as NodeJS.WriteStream,
			...options
		})
		await settle()
	})

	return {
		cleanup: async () => {
			if (cleaned) {
				return
			}

			cleaned = true
			await act(async () => {
				rawApp.cleanup()
				await settle()
			})
			stdin.destroy()
			stdout.destroy()
			stderr.destroy()
		},
		getOutput: () => output,
		rerender: async (nextNode: ReactNode) => {
			await act(async () => {
				rawApp.rerender(nextNode)
				await settle()
			})
		},
		stderr,
		stdin,
		stdout,
		unmount: async () => {
			await act(async () => {
				rawApp.unmount()
				await settle()
			})
		}
	}
}

async function waitForAsyncWork(delay = 0) {
	await act(async () => {
		await settle(delay)
	})
}

async function runWithAct<T>(action: () => T | Promise<T>, delay = 0) {
	let result!: T

	await act(async () => {
		result = await action()
		await settle(delay)
	})

	return result
}

async function renderNode(node: ReactNode, options?: Omit<RenderOptions, "concurrent">) {
	return await createConcurrentApp(node, options)
}

async function renderToStringWithAct(node: ReactNode) {
	return await runWithAct(() => renderToString(node))
}

async function renderWithRuntime(node: ReactNode, runtime?: Runtime) {
	return await renderNode(<InkwindProvider runtime={runtime}>{node}</InkwindProvider>)
}

export { renderNode, renderToStringWithAct, renderWithRuntime, runWithAct, waitForAsyncWork }
