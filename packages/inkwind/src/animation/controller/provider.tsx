import type { PropsWithChildren } from "react"
import { createContext, useContext, useEffect } from "react"
import { formatError } from "../../errors/format.ts"
import { retainAnimationClock } from "../engine/frame.ts"
import type { AnimationConfig } from "../types.ts"

const defaultAnimationConfig: AnimationConfig = {
	maxFps: 30
}

const AnimationConfigContext = createContext<AnimationConfig>(defaultAnimationConfig)

function writeAnimationError(message: string) {
	process.stderr.write(`${message}\n`)
}

/**
 * Returns the active animation clock config for the current subtree.
 */
export function useAnimationConfig() {
	return useContext(AnimationConfigContext)
}

/**
 * Starts Motion's manual frame loop for terminal rendering.
 */
export function AnimationProvider({
	children,
	config
}: PropsWithChildren<{
	readonly config?: AnimationConfig
}>) {
	const resolvedConfig = {
		maxFps: config?.maxFps ?? defaultAnimationConfig.maxFps
	}

	useEffect(
		() =>
			retainAnimationClock(resolvedConfig).match(
				(release) => release,
				(error) => {
					writeAnimationError(formatError(error))
					return
				}
			),
		[
			resolvedConfig.maxFps
		]
	)

	return (
		<AnimationConfigContext.Provider value={resolvedConfig}>
			{children}
		</AnimationConfigContext.Provider>
	)
}
