import type { ReactNode } from "react"
import type { BaseStyle } from "../../../styling/types/index.ts"
import type { FeedbackTone } from "../shared.tsx"

export type ProgressBarProps = {
	readonly label?: ReactNode
	readonly max?: number
	readonly showValue?: boolean
	readonly style?: BaseStyle
	readonly tone?: FeedbackTone
	readonly value: number
	readonly width?: number
}
