import type { PropsWithChildren } from "react"
import type { AppError, AppResult, AppResultAsync } from "../../../errors/types.ts"

export type CheckboxErrorCode = "checkbox_toggle_failed"

export type CheckboxErrorContext = {
	readonly checked: boolean
}

export type CheckboxError = AppError & {
	readonly code: CheckboxErrorCode
	readonly context?: CheckboxErrorContext
	readonly module: "checkbox"
}

export type CheckboxResult<Value> = AppResult<Value, CheckboxError>

export type CheckboxResultAsync<Value> = AppResultAsync<Value, CheckboxError>

export type CheckboxProps = PropsWithChildren<{
	readonly active?: boolean
	readonly checked?: boolean
	readonly defaultChecked?: boolean
	readonly disabled?: boolean
	readonly onToggle?: (checked: boolean) => void
}>
