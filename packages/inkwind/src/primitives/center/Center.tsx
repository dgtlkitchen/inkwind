import { Box as InkBox } from "ink"
import { useAnimatedStyle } from "../../animation/render/style.ts"
import { compactBoxProps } from "../shared/render.tsx"
import type { CenterProps } from "./types.ts"

/**
 * Convenience primitive that centers its children along one or both axes.
 */
export function Center({ axis = "both", animatedStyle, children, style }: CenterProps) {
	const compiled = useAnimatedStyle(
		"box",
		{
			...style,
			...(axis === "horizontal"
				? {}
				: {
						align: "center"
					}),
			direction: "row",
			...(axis === "vertical"
				? {}
				: {
						justify: "center"
					})
		},
		animatedStyle
	)

	return <InkBox {...compactBoxProps(compiled.boxProps)}>{children}</InkBox>
}
