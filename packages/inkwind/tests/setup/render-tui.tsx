import { renderToString } from "ink"
import type { ReactNode } from "react"
import { InkwindProvider } from "../../src/runtime/provider/provider.tsx"

const ANSI_PATTERN = /\u001B\[[0-?]*[ -/]*[@-~]/g

export type RenderTuiOptions = {
	readonly columns?: number
	readonly stripAnsi?: boolean
}

const normalizeRenderOutput = (output: string) => output.replaceAll("\r\n", "\n").trimEnd()

export const stripAnsi = (output: string) => output.replace(ANSI_PATTERN, "")

export const renderTui = (node: ReactNode, options: RenderTuiOptions = {}) => {
	const { columns = 80, stripAnsi: shouldStripAnsi = false } = options
	const output = renderToString(<InkwindProvider>{node}</InkwindProvider>, {
		columns
	})
	const normalized = normalizeRenderOutput(output)

	return shouldStripAnsi ? stripAnsi(normalized) : normalized
}

export const renderPlainTui = (
	node: ReactNode,
	options: Omit<RenderTuiOptions, "stripAnsi"> = {}
) =>
	renderTui(node, {
		...options,
		stripAnsi: true
	})

export const flushMicrotasks = async (times = 2) => {
	for (let index = 0; index < times; index += 1) {
		await Promise.resolve()
	}
}
