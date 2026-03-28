import type { PropsWithChildren } from "react"
import type { AnimationStyle } from "../../animation/types.ts"
import type { StyleInput } from "../../styling/types/index.ts"

export type BoxLikeStyle = StyleInput<"box">

export type TextLikeStyle = StyleInput<"text">

export type BoxLikeAnimatedStyle = AnimationStyle<"box">

export type TextLikeAnimatedStyle = AnimationStyle<"text">

export type BoxLikeProps = PropsWithChildren<{
	readonly animatedStyle?: BoxLikeAnimatedStyle
	readonly style?: BoxLikeStyle
}>

export type TextLikeProps = PropsWithChildren<{
	readonly animatedStyle?: TextLikeAnimatedStyle
	readonly style?: TextLikeStyle
}>
