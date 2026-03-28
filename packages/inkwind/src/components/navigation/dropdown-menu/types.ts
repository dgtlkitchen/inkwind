import type { AppError, AppResult, AppResultAsync } from "../../../errors/types.ts"
import type { BaseStyle } from "../../../styling/types/index.ts"

export type DropdownMenuItem = {
	readonly description?: string
	readonly disabled?: boolean
	readonly id: string
	readonly label: string
}

export type DropdownMenuErrorCode = "dropdown_menu_open_failed" | "dropdown_menu_select_failed"

export type DropdownMenuErrorContext = {
	readonly id?: string
	readonly phase: "open" | "select"
}

export type DropdownMenuError = AppError & {
	readonly code: DropdownMenuErrorCode
	readonly context?: DropdownMenuErrorContext
	readonly module: "dropdown-menu"
}

export type DropdownMenuResult<Value> = AppResult<Value, DropdownMenuError>

export type DropdownMenuResultAsync<Value> = AppResultAsync<Value, DropdownMenuError>

export type DropdownMenuProps = {
	readonly active?: boolean
	readonly defaultOpen?: boolean
	readonly items: readonly DropdownMenuItem[]
	readonly label: string
	readonly onOpenChange?: (open: boolean) => void
	readonly onSelect?: (id: string) => void
	readonly style?: BaseStyle
}
