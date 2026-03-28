import type { AppError, AppResult, AppResultAsync } from "../../../errors/types.ts"
import type { BoxStyle } from "../../../styling/types/index.ts"

export type InputErrorCode = "input_change_failed" | "input_submit_failed"

export type InputErrorContext = {
	readonly phase: "change" | "submit"
	readonly value: string
}

export type InputError = AppError & {
	readonly code: InputErrorCode
	readonly context?: InputErrorContext
	readonly module: "input"
}

export type InputResult<Value> = AppResult<Value, InputError>

export type InputResultAsync<Value> = AppResultAsync<Value, InputError>

export type InputProps = {
	readonly active?: boolean
	readonly defaultValue?: string
	readonly disabled?: boolean
	readonly invalid?: boolean
	readonly onChange?: (value: string) => void
	readonly onSubmit?: (value: string) => void
	readonly placeholder?: string
	readonly style?: BoxStyle
	readonly suggestions?: readonly string[]
	readonly value?: string
}
