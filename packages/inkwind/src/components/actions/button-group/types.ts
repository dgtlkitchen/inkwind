import type { AppError, AppResult, AppResultAsync } from "../../../errors/types.ts"
import type { BaseStyle } from "../../../styling/types/index.ts"
import type { ButtonTone, ButtonVariant } from "../button/types.ts"

export type ButtonGroupItem = {
	readonly description?: string
	readonly disabled?: boolean
	readonly id: string
	readonly label: string
	readonly tone?: ButtonTone
	readonly variant?: ButtonVariant
}

export type ButtonGroupErrorCode = "button_group_change_failed" | "button_group_press_failed"

export type ButtonGroupErrorContext = {
	readonly id: string
	readonly phase: "change" | "press"
}

export type ButtonGroupError = AppError & {
	readonly code: ButtonGroupErrorCode
	readonly context?: ButtonGroupErrorContext
	readonly module: "button-group"
}

export type ButtonGroupResult<Value> = AppResult<Value, ButtonGroupError>

export type ButtonGroupResultAsync<Value> = AppResultAsync<Value, ButtonGroupError>

export type ButtonGroupProps = {
	readonly active?: boolean
	readonly defaultValue?: string
	readonly items: readonly ButtonGroupItem[]
	readonly onChange?: (id: string) => void
	readonly onPress?: (id: string) => void
	readonly style?: BaseStyle
	readonly value?: string
}
