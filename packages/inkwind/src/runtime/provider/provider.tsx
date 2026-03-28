import { useStdout } from "ink"
import type { PropsWithChildren } from "react"
import { createContext, useEffect, useLayoutEffect, useRef } from "react"
import { AnimationProvider } from "../../animation/controller/provider.tsx"
import type { AnimationConfig } from "../../animation/types.ts"
import { createTheme } from "../../tokens/theme.ts"
import type { InkwindTheme } from "../../tokens/types.ts"
import type { Runtime } from "../types.ts"
import { createRuntime } from "./create.ts"

const RuntimeContext = createContext<Runtime | undefined>(undefined)
const DEFAULT_VIEWPORT_HEIGHT = 24
const DEFAULT_VIEWPORT_WIDTH = 80

type InkwindProviderProps = PropsWithChildren<{
	readonly animation?: AnimationConfig
	readonly runtime?: Runtime
	readonly theme?: InkwindTheme
}>

type ManagedRuntimeTheme = {
	readonly runtime: Runtime
	readonly theme: InkwindTheme
}

function captureRuntimeTheme(runtime: Runtime) {
	return createTheme(runtime.themeStore.getSnapshot())
}

function restoreManagedRuntimeTheme(state: ManagedRuntimeTheme | undefined) {
	state?.runtime.setTheme(state.theme)
}

function RuntimeViewportSync({ runtime }: { readonly runtime: Runtime }) {
	const { stdout } = useStdout()

	useLayoutEffect(() => {
		const syncViewport = () => {
			runtime.services.geometry.setViewport({
				height:
					"rows" in stdout && typeof stdout.rows === "number"
						? stdout.rows
						: DEFAULT_VIEWPORT_HEIGHT,
				width:
					"columns" in stdout && typeof stdout.columns === "number"
						? stdout.columns
						: DEFAULT_VIEWPORT_WIDTH,
				x: 0,
				y: 0
			})
		}

		syncViewport()
		if (typeof stdout.on !== "function") {
			return
		}

		stdout.on("resize", syncViewport)
		return () => {
			stdout.off?.("resize", syncViewport)
		}
	}, [
		runtime,
		stdout
	])

	return null
}

/**
 * Provides the stable inkwind runtime container to the component tree.
 */
function InkwindProvider({ animation, children, runtime, theme }: InkwindProviderProps) {
	const runtimeRef = useRef(runtime ?? createRuntime())
	const activeRuntime = runtime ?? runtimeRef.current
	const managedThemeRef = useRef<ManagedRuntimeTheme | undefined>(undefined)

	useEffect(() => {
		const managedRuntime = managedThemeRef.current
		if (managedRuntime && managedRuntime.runtime !== activeRuntime) {
			restoreManagedRuntimeTheme(managedRuntime)
			managedThemeRef.current = undefined
		}

		if (theme !== undefined) {
			if (managedThemeRef.current?.runtime !== activeRuntime) {
				managedThemeRef.current = {
					runtime: activeRuntime,
					theme: captureRuntimeTheme(activeRuntime)
				}
			}

			activeRuntime.setTheme(theme)
			return
		}

		if (managedThemeRef.current?.runtime === activeRuntime) {
			restoreManagedRuntimeTheme(managedThemeRef.current)
			managedThemeRef.current = undefined
		}
	}, [
		activeRuntime,
		theme
	])

	useEffect(
		() => () => {
			restoreManagedRuntimeTheme(managedThemeRef.current)
			managedThemeRef.current = undefined
		},
		[]
	)

	return (
		<RuntimeContext.Provider value={activeRuntime}>
			<AnimationProvider config={animation}>
				<RuntimeViewportSync runtime={activeRuntime} />
				{children}
			</AnimationProvider>
		</RuntimeContext.Provider>
	)
}

export type { InkwindProviderProps }
export { InkwindProvider, RuntimeContext }
