import { type DOMElement, Box as InkBox } from "ink"
import { forwardRef } from "react"
import { useAnimatedStyle } from "../../animation/render/style.ts"
import { compactBoxProps } from "../shared/render.tsx"
import type { StackProps } from "./types.ts"

/**
 * Opinionated flex primitive optimized for stacked spacing.
 */
export const Stack = forwardRef<DOMElement, StackProps>(function Stack(
	{ animatedStyle, children, style },
	ref
) {
	const compiled = useAnimatedStyle(
		"box",
		{
			direction: "column",
			...style
		},
		animatedStyle
	)

	return (
		<InkBox
			ref={ref}
			{...compactBoxProps(compiled.boxProps)}>
			{children}
		</InkBox>
	)
})
