import type { PropsWithChildren, ReactNode } from "react"
import type { AppError, AppResult, AppResultAsync } from "../../../errors/types.ts"
import type {
	AnchorId,
	OverlayId,
	Placement,
	PlacementAlign,
	PlacementCollision,
	PlacementRequest,
	PlacementSide,
	Rect
} from "../../../runtime/types.ts"
import type { BoxStyle } from "../../../styling/types/index.ts"

export type PopoverErrorCode = "popover_open_change_failed"

export type PopoverErrorContext = {
	readonly open: boolean
}

export type PopoverError = AppError & {
	readonly code: PopoverErrorCode
	readonly context?: PopoverErrorContext
	readonly module: "popover"
}

export type PopoverResult<Value> = AppResult<Value, PopoverError>

export type PopoverResultAsync<Value> = AppResultAsync<Value, PopoverError>

export type PopoverProps = PropsWithChildren<{
	readonly align?: PlacementAlign
	readonly anchor?: ReactNode
	readonly anchorId?: AnchorId
	readonly anchorRect?: Rect
	readonly anchorStyle?: BoxStyle
	readonly collision?: PlacementCollision
	readonly gap?: PlacementRequest["gap"]
	readonly onOpenChange?: (open: boolean) => void
	readonly open: boolean
	readonly overlayId?: OverlayId
	readonly placement?: Placement
	readonly side?: PlacementSide
	readonly style?: BoxStyle
	readonly title?: string
}>
