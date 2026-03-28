import type { AppError, AppResult, AppResultAsync } from "../../../errors/types.ts"
import type { BaseStyle } from "../../../styling/types/index.ts"

export type RadioGroupItem = {
	readonly description?: string
	readonly disabled?: boolean
	readonly id: string
	readonly label: string
}

export type RadioGroupErrorCode = "radio_group_change_failed"

export type RadioGroupErrorContext = {
	readonly id: string
}

export type RadioGroupError = AppError & {
	readonly code: RadioGroupErrorCode
	readonly context?: RadioGroupErrorContext
	readonly module: "radio-group"
}

export type RadioGroupResult<Value> = AppResult<Value, RadioGroupError>

export type RadioGroupResultAsync<Value> = AppResultAsync<Value, RadioGroupError>

export type RadioGroupProps = {
	readonly active?: boolean
	readonly defaultValue?: string
	readonly items: readonly RadioGroupItem[]
	readonly onChange?: (id: string) => void
	readonly style?: BaseStyle
	readonly value?: string
}
