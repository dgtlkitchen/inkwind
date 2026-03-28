import type { ReactNode } from "react"
import type { AppError, AppResult, AppResultAsync } from "../../../errors/types.ts"
import type { BoxStyle } from "../../../styling/types/index.ts"

export type TabItem = {
	readonly content: ReactNode
	readonly disabled?: boolean
	readonly id: string
	readonly label: string
}

export type TabsErrorCode = "tabs_change_failed"

export type TabsErrorContext = {
	readonly id: string
}

export type TabsError = AppError & {
	readonly code: TabsErrorCode
	readonly context?: TabsErrorContext
	readonly module: "tabs"
}

export type TabsResult<Value> = AppResult<Value, TabsError>

export type TabsResultAsync<Value> = AppResultAsync<Value, TabsError>

export type TabsProps = {
	readonly active?: boolean
	readonly defaultValue?: string
	readonly items: readonly TabItem[]
	readonly onChange?: (id: string) => void
	readonly style?: BoxStyle
	readonly value?: string
}
