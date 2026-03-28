import { Box as InkBox } from "ink"
import { useAnimatedStyle } from "../../animation/render/style.ts"
import { compactBoxProps } from "../shared/render.tsx"
import type { FlexProps } from "./types.ts"

/**
 * Flexible layout primitive for row and column composition.
 */
export function Flex({ animatedStyle, children, style }: FlexProps) {
	const compiled = useAnimatedStyle(
		"box",
		{
			direction: "row",
			...style
		},
		animatedStyle
	)

	return <InkBox {...compactBoxProps(compiled.boxProps)}>{children}</InkBox>
}
