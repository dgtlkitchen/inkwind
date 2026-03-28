import { Text as InkText } from "ink"
import { useAnimatedStyle } from "../../animation/render/style.ts"
import type { SeparatorProps } from "./types.ts"

const DEFAULT_HORIZONTAL_LENGTH = 24
const DEFAULT_VERTICAL_LENGTH = 1

function resolveLength(axis: SeparatorProps["axis"], length: number | undefined) {
	const fallback = axis === "vertical" ? DEFAULT_VERTICAL_LENGTH : DEFAULT_HORIZONTAL_LENGTH
	return Math.max(0, Math.floor(length ?? fallback))
}

/**
 * Minimal separator primitive for dividing content blocks.
 */
export function Separator({ animatedStyle, axis = "horizontal", length, style }: SeparatorProps) {
	const compiled = useAnimatedStyle("text", style, animatedStyle)
	const separatorLength = resolveLength(axis, length)
	const glyph =
		axis === "horizontal"
			? "─".repeat(separatorLength)
			: Array.from(
					{
						length: separatorLength
					},
					() => "│"
				).join("\n")
	return <InkText {...compiled.textProps}>{glyph}</InkText>
}
