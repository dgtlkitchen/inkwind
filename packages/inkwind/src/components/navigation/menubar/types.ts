import type { AppError, AppResult, AppResultAsync } from "../../../errors/types.ts"
import type { BaseStyle } from "../../../styling/types/index.ts"

export type MenubarMenuItem = {
	readonly description?: string
	readonly disabled?: boolean
	readonly id: string
	readonly label: string
}

export type MenubarMenu = {
	readonly id: string
	readonly items: readonly MenubarMenuItem[]
	readonly label: string
}

export type MenubarErrorCode = "menubar_select_failed"

export type MenubarErrorContext = {
	readonly id: string
}

export type MenubarError = AppError & {
	readonly code: MenubarErrorCode
	readonly context?: MenubarErrorContext
	readonly module: "menubar"
}

export type MenubarResult<Value> = AppResult<Value, MenubarError>

export type MenubarResultAsync<Value> = AppResultAsync<Value, MenubarError>

export type MenubarProps = {
	readonly active?: boolean
	readonly menus: readonly MenubarMenu[]
	readonly onSelect?: (id: string) => void
	readonly style?: BaseStyle
}
