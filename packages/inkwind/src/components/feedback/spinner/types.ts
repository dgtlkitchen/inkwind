import type { ReactNode } from "react"
import type { BaseStyle } from "../../../styling/types/index.ts"
import type { FeedbackTone } from "../shared.tsx"

export type SpinnerProps = {
	readonly frames?: readonly string[]
	readonly interval?: number
	readonly label?: ReactNode
	readonly style?: BaseStyle
	readonly tone?: FeedbackTone
}
