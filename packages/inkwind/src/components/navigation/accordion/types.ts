import type { ReactNode } from "react"
import type { AppError, AppResult, AppResultAsync } from "../../../errors/types.ts"
import type { BaseStyle } from "../../../styling/types/index.ts"

export type AccordionItem = {
	readonly content: ReactNode
	readonly disabled?: boolean
	readonly id: string
	readonly label: string
}

export type AccordionErrorCode = "accordion_change_failed"

export type AccordionErrorContext = {
	readonly expandedIds: readonly string[]
}

export type AccordionError = AppError & {
	readonly code: AccordionErrorCode
	readonly context?: AccordionErrorContext
	readonly module: "accordion"
}

export type AccordionResult<Value> = AppResult<Value, AccordionError>

export type AccordionResultAsync<Value> = AppResultAsync<Value, AccordionError>

export type AccordionProps = {
	readonly active?: boolean
	readonly defaultExpandedIds?: readonly string[]
	readonly items: readonly AccordionItem[]
	readonly multiple?: boolean
	readonly onExpandedChange?: (expandedIds: readonly string[]) => void
	readonly style?: BaseStyle
}
