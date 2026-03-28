import type { PropsWithChildren, ReactNode } from "react"
import type { BaseStyle } from "../../../styling/types/index.ts"
import type { FeedbackTone } from "../shared.tsx"

export type StatusMessageProps = PropsWithChildren<{
	readonly description?: ReactNode
	readonly style?: BaseStyle
	readonly title?: ReactNode
	readonly tone?: FeedbackTone
}>
