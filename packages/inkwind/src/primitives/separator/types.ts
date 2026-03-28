import type { TextStyle } from "../../styling/types/index.ts"
import type { TextLikeAnimatedStyle } from "../shared/props.ts"

export type SeparatorProps = {
	readonly animatedStyle?: TextLikeAnimatedStyle
	readonly axis?: "horizontal" | "vertical"
	readonly length?: number
	readonly style?: TextStyle
}
