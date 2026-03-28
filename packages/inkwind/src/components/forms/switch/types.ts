import type { PropsWithChildren } from "react"
import type { AppError, AppResult, AppResultAsync } from "../../../errors/types.ts"

export type SwitchErrorCode = "switch_toggle_failed"

export type SwitchErrorContext = {
	readonly checked: boolean
}

export type SwitchError = AppError & {
	readonly code: SwitchErrorCode
	readonly context?: SwitchErrorContext
	readonly module: "switch"
}

export type SwitchResult<Value> = AppResult<Value, SwitchError>

export type SwitchResultAsync<Value> = AppResultAsync<Value, SwitchError>

export type SwitchProps = PropsWithChildren<{
	readonly active?: boolean
	readonly checked?: boolean
	readonly defaultChecked?: boolean
	readonly disabled?: boolean
	readonly onToggle?: (checked: boolean) => void
}>
