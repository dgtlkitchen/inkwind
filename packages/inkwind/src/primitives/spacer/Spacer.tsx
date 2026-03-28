import { Box as InkBox, Spacer as InkSpacer } from "ink"
import { useAnimatedStyle } from "../../animation/render/style.ts"
import { compactBoxProps } from "../shared/render.tsx"
import type { SpacerProps } from "./types.ts"

function resolveSize(size: SpacerProps["size"]) {
	if (size === undefined) {
		return
	}

	if (!Number.isFinite(size)) {
		return 0
	}

	return Math.max(0, Math.floor(size))
}

function resolveSpacerStyle(style: SpacerProps["style"], size: SpacerProps["size"]) {
	const resolvedSize = resolveSize(size)
	if (resolvedSize !== undefined) {
		return {
			...style,
			width: resolvedSize
		}
	}

	if (!style) {
		return
	}

	if (
		style.grow === undefined &&
		style.maxWidth === undefined &&
		style.minWidth === undefined &&
		style.shrink === undefined &&
		style.width === undefined
	) {
		return {
			...style,
			grow: 1
		}
	}

	return style
}

/**
 * Flexible spacer with optional fixed-size mode.
 */
export function Spacer({ animatedStyle, size, style }: SpacerProps) {
	const spacerStyle = resolveSpacerStyle(style, size)
	if (!spacerStyle) {
		return <InkSpacer />
	}

	const compiled = useAnimatedStyle("box", spacerStyle, animatedStyle)

	return <InkBox {...compactBoxProps(compiled.boxProps)} />
}
