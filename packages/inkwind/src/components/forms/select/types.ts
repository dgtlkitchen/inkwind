import type { AppError, AppResult, AppResultAsync } from "../../../errors/types.ts"
import type { BaseStyle } from "../../../styling/types/index.ts"

export type SelectOption = {
	readonly description?: string
	readonly disabled?: boolean
	readonly id: string
	readonly label: string
}

export type SelectErrorCode = "select_change_failed"

export type SelectErrorContext = {
	readonly id: string
}

export type SelectError = AppError & {
	readonly code: SelectErrorCode
	readonly context?: SelectErrorContext
	readonly module: "select"
}

export type SelectResult<Value> = AppResult<Value, SelectError>

export type SelectResultAsync<Value> = AppResultAsync<Value, SelectError>

export type SelectProps = {
	readonly active?: boolean
	readonly defaultValue?: string
	readonly onChange?: (id: string) => void
	readonly options: readonly SelectOption[]
	readonly placeholder?: string
	readonly style?: BaseStyle
	readonly value?: string
}
