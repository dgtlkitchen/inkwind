import { Text as InkText } from "ink"
import { useAnimatedStyle } from "../../animation/render/style.ts"
import type { TextProps } from "./types.ts"

/**
 * Typography primitive with typed terminal emphasis controls.
 */
export function Text({ animatedStyle, children, style }: TextProps) {
	const compiled = useAnimatedStyle("text", style, animatedStyle)
	return <InkText {...compiled.textProps}>{children}</InkText>
}
