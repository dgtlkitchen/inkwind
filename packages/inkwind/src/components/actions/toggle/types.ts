import type { PropsWithChildren } from "react"
import type { AppError, AppResult, AppResultAsync } from "../../../errors/types.ts"
import type { BaseStyle } from "../../../styling/types/index.ts"
import type { ButtonTone } from "../button/types.ts"

export type ToggleErrorCode = "toggle_change_failed"

export type ToggleErrorContext = {
	readonly pressed: boolean
}

export type ToggleError = AppError & {
	readonly code: ToggleErrorCode
	readonly context?: ToggleErrorContext
	readonly module: "toggle"
}

export type ToggleResult<Value> = AppResult<Value, ToggleError>

export type ToggleResultAsync<Value> = AppResultAsync<Value, ToggleError>

export type ToggleProps = PropsWithChildren<{
	readonly active?: boolean
	readonly defaultPressed?: boolean
	readonly disabled?: boolean
	readonly onToggle?: (pressed: boolean) => void
	readonly pressed?: boolean
	readonly style?: BaseStyle
	readonly tone?: ButtonTone
}>
