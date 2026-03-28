import { type DOMElement, Box as InkBox } from "ink"
import { forwardRef } from "react"
import { useAnimatedStyle } from "../../animation/render/style.ts"
import { compactBoxProps } from "../shared/render.tsx"
import type { BoxProps } from "./types.ts"

/**
 * General-purpose container primitive with typed layout and border props.
 */
export const Box = forwardRef<DOMElement, BoxProps>(function Box(
	{ animatedStyle, children, style },
	ref
) {
	const compiled = useAnimatedStyle("box", style, animatedStyle)
	return (
		<InkBox
			ref={ref}
			{...compactBoxProps(compiled.boxProps)}>
			{children}
		</InkBox>
	)
})
