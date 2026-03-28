import type { PropsWithChildren } from "react"
import type { BaseStyle } from "../../../styling/types/index.ts"
import type { IntentTone } from "../../../tokens/types.ts"

export type BadgeTone = IntentTone | "accent"

export type BadgeProps = PropsWithChildren<{
	readonly style?: BaseStyle
	readonly tone?: BadgeTone
}>
