import { useEffect, useRef, useSyncExternalStore } from "react"
import { useCompiledStyle } from "../../primitives/shared/render.tsx"
import { useInkwindRuntime, useRuntimeSelector } from "../../runtime/provider/hooks.ts"
import { createCompileCache } from "../../styling/compiler/cache.ts"
import { compileStyle } from "../../styling/compiler/compile.ts"
import type { CompiledStyle } from "../../styling/compiler/types.ts"
import type { BoxStyle, StyleTarget, TextStyle } from "../../styling/types/index.ts"
import type { InkwindTheme } from "../../tokens/types.ts"
import type { AnimationStyle } from "../types.ts"
import { areAnimatedStyleInputsEqual, createAnimatedStyleStore } from "./store.ts"

const animatedCompileCache = createCompileCache()

type AnimatedStoreRef<Target extends StyleTarget> = ReturnType<
	typeof createAnimatedStyleStore<Target>
>

function compileAnimatedStyle(
	target: StyleTarget,
	style: BoxStyle | TextStyle | undefined,
	snapshot: Record<string, unknown>,
	theme: InkwindTheme
) {
	const combinedStyle = {
		...style,
		...snapshot
	}

	return target === "box"
		? compileStyle(
				{
					style: combinedStyle as BoxStyle,
					target: "box",
					theme
				},
				animatedCompileCache
			)
		: compileStyle(
				{
					style: combinedStyle as TextStyle,
					target: "text",
					theme
				},
				animatedCompileCache
			)
}

function useAnimatedSnapshot(animatedStyle?: AnimationStyle) {
	const storeRef = useRef<AnimatedStoreRef<StyleTarget>>(createAnimatedStyleStore(undefined))

	if (!areAnimatedStyleInputsEqual(storeRef.current.input, animatedStyle)) {
		storeRef.current.cleanup()
		storeRef.current = createAnimatedStyleStore(animatedStyle)
	}

	useEffect(
		() => () => {
			storeRef.current.cleanup()
		},
		[]
	)

	return useSyncExternalStore(
		storeRef.current.subscribe,
		storeRef.current.getSnapshot,
		storeRef.current.getSnapshot
	)
}

/**
 * Compiles a static style and an animated leaf-style overlay into Ink props.
 */
export function useAnimatedStyle(
	target: "box",
	style: BoxStyle | undefined,
	animatedStyle?: AnimationStyle<"box">
): CompiledStyle<"box">
export function useAnimatedStyle(
	target: "text",
	style: TextStyle | undefined,
	animatedStyle?: AnimationStyle<"text">
): CompiledStyle<"text">
export function useAnimatedStyle(
	target: StyleTarget,
	style: BoxStyle | TextStyle | undefined,
	animatedStyle?: AnimationStyle
): CompiledStyle {
	const compiledStaticStyle = useCompiledStyle(target, style)
	const runtime = useInkwindRuntime()
	const theme = useRuntimeSelector(runtime.themeStore, (state): InkwindTheme => state)
	const snapshot = useAnimatedSnapshot(animatedStyle)

	if (!snapshot) {
		return compiledStaticStyle
	}

	const compiled = compileAnimatedStyle(target, style, snapshot, theme)

	if (compiled.isOk()) {
		return compiled.value
	}

	return {
		...compiledStaticStyle,
		diagnostics: [
			...compiledStaticStyle.diagnostics,
			{
				code: "compiler_compile_error",
				field: "animatedStyle",
				message: compiled.error.message,
				severity: "error"
			}
		]
	}
}
