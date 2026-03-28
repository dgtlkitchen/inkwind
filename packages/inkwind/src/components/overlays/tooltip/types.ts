import type { ReactNode } from "react"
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

export type TooltipProps = {
	readonly align?: PlacementAlign
	readonly anchor?: ReactNode
	readonly anchorId?: AnchorId
	readonly anchorRect?: Rect
	readonly anchorStyle?: BoxStyle
	readonly collision?: PlacementCollision
	readonly content: ReactNode
	readonly gap?: PlacementRequest["gap"]
	readonly open: boolean
	readonly overlayId?: OverlayId
	readonly placement?: Placement
	readonly side?: PlacementSide
	readonly style?: BoxStyle
}
