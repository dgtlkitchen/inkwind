import type { PropsWithChildren } from "react"
import type { BoxLikeAnimatedStyle, BoxLikeStyle } from "../shared/props.ts"

export type CenterProps = PropsWithChildren<{
	readonly animatedStyle?: BoxLikeAnimatedStyle
	readonly axis?: "both" | "horizontal" | "vertical"
	readonly style?: Omit<BoxLikeStyle, "direction">
}>
