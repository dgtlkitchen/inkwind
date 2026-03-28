import type { PropsWithChildren } from "react"
import type { AppError, AppResult, AppResultAsync } from "../../../errors/types.ts"
import type { OverlayId } from "../../../runtime/types.ts"
import type { BoxStyle } from "../../../styling/types/index.ts"

export type DialogErrorCode = "dialog_open_change_failed"

export type DialogErrorContext = {
	readonly open: boolean
}

export type DialogError = AppError & {
	readonly code: DialogErrorCode
	readonly context?: DialogErrorContext
	readonly module: "dialog"
}

export type DialogResult<Value> = AppResult<Value, DialogError>

export type DialogResultAsync<Value> = AppResultAsync<Value, DialogError>

export type DialogProps = PropsWithChildren<{
	readonly active?: boolean
	readonly description?: string
	readonly height?: number
	readonly onOpenChange?: (open: boolean) => void
	readonly open: boolean
	readonly overlayId?: OverlayId
	readonly style?: BoxStyle
	readonly title: string
	readonly width?: number
}>
