import type { PropsWithChildren } from "react"
import type { AppError, AppResult, AppResultAsync } from "../../../errors/types.ts"
import type { BaseStyle } from "../../../styling/types/index.ts"
import type { IntentTone } from "../../../tokens/types.ts"

export type ButtonTone = IntentTone | "accent"

export type ButtonVariant = "ghost" | "outline" | "solid"

export type ButtonSize = "lg" | "md" | "sm"

export type ButtonErrorCode = "button_press_failed"

export type ButtonErrorContext = {
	readonly action: "press"
}

export type ButtonError = AppError & {
	readonly code: ButtonErrorCode
	readonly context?: ButtonErrorContext
	readonly module: "button"
}

export type ButtonResult<Value> = AppResult<Value, ButtonError>

export type ButtonResultAsync<Value> = AppResultAsync<Value, ButtonError>

export type ButtonProps = PropsWithChildren<{
	readonly description?: string
	readonly disabled?: boolean
	readonly onPress?: () => void
	readonly selected?: boolean
	readonly size?: ButtonSize
	readonly style?: BaseStyle
	readonly tone?: ButtonTone
	readonly variant?: ButtonVariant
}>
