import type { AppError, AppResult, AppResultAsync } from "../../../errors/types.ts"
import type { BaseStyle } from "../../../styling/types/index.ts"

export type ComboboxOption = {
	readonly detail?: string
	readonly disabled?: boolean
	readonly id: string
	readonly keywords?: readonly string[]
	readonly label: string
}

export type ComboboxErrorCode = "combobox_change_failed"

export type ComboboxErrorContext = {
	readonly id: string
}

export type ComboboxError = AppError & {
	readonly code: ComboboxErrorCode
	readonly context?: ComboboxErrorContext
	readonly module: "combobox"
}

export type ComboboxResult<Value> = AppResult<Value, ComboboxError>

export type ComboboxResultAsync<Value> = AppResultAsync<Value, ComboboxError>

export type ComboboxProps = {
	readonly active?: boolean
	readonly defaultQuery?: string
	readonly onChange?: (id: string) => void
	readonly options: readonly ComboboxOption[]
	readonly placeholder?: string
	readonly query?: string
	readonly style?: BaseStyle
}
