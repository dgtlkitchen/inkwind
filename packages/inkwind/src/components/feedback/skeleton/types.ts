import type { BaseStyle } from "../../../styling/types/index.ts"
import type { FeedbackTone } from "../shared.tsx"

export type SkeletonProps = {
	readonly lines?: number
	readonly style?: BaseStyle
	readonly tone?: FeedbackTone
	readonly width?: number
}
