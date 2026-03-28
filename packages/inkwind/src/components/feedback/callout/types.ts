import type { PropsWithChildren, ReactNode } from "react"
import type { BaseStyle } from "../../../styling/types/index.ts"
import type { FeedbackTone } from "../shared.tsx"

export type CalloutProps = PropsWithChildren<{
	readonly label?: ReactNode
	readonly style?: BaseStyle
	readonly title?: ReactNode
	readonly tone?: FeedbackTone
}>
