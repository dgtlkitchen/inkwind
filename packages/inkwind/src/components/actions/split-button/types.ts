import type { AppError, AppResult, AppResultAsync } from "../../../errors/types.ts"
import type { BaseStyle } from "../../../styling/types/index.ts"
import type { ButtonTone } from "../button/types.ts"

export type SplitButtonAction = {
	readonly disabled?: boolean
	readonly id: string
	readonly label: string
	readonly tone?: ButtonTone
}

export type SplitButtonErrorCode = "split_button_action_failed" | "split_button_change_failed"

export type SplitButtonErrorContext = {
	readonly id: string
	readonly phase: "change" | "press"
}

export type SplitButtonError = AppError & {
	readonly code: SplitButtonErrorCode
	readonly context?: SplitButtonErrorContext
	readonly module: "split-button"
}

export type SplitButtonResult<Value> = AppResult<Value, SplitButtonError>

export type SplitButtonResultAsync<Value> = AppResultAsync<Value, SplitButtonError>

export type SplitButtonProps = {
	readonly active?: boolean
	readonly actions: readonly SplitButtonAction[]
	readonly defaultActionId?: string
	readonly label?: string
	readonly onAction?: (id: string) => void
	readonly onChange?: (id: string) => void
	readonly style?: BaseStyle
	readonly value?: string
}
