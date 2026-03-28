import type { AppError, AppResult, AppResultAsync } from "../../../errors/types.ts"
import type { BaseStyle } from "../../../styling/types/index.ts"

export type SidebarItem = {
	readonly description?: string
	readonly disabled?: boolean
	readonly id: string
	readonly label: string
}

export type SidebarErrorCode = "sidebar_change_failed"

export type SidebarErrorContext = {
	readonly id: string
}

export type SidebarError = AppError & {
	readonly code: SidebarErrorCode
	readonly context?: SidebarErrorContext
	readonly module: "sidebar"
}

export type SidebarResult<Value> = AppResult<Value, SidebarError>

export type SidebarResultAsync<Value> = AppResultAsync<Value, SidebarError>

export type SidebarProps = {
	readonly active?: boolean
	readonly defaultValue?: string
	readonly items: readonly SidebarItem[]
	readonly onChange?: (id: string) => void
	readonly style?: BaseStyle
	readonly title?: string
	readonly value?: string
}
