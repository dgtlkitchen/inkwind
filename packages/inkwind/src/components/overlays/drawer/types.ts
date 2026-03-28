import type { PropsWithChildren } from "react"
import type { OverlayId } from "../../../runtime/types.ts"
import type { BaseStyle } from "../../../styling/types/index.ts"

export type DrawerSide = "bottom" | "left" | "right" | "top"

export type DrawerProps = PropsWithChildren<{
	readonly active?: boolean
	readonly description?: string
	readonly onOpenChange?: (open: boolean) => void
	readonly open: boolean
	readonly overlayId?: OverlayId
	readonly side?: DrawerSide
	readonly size?: number
	readonly style?: BaseStyle
	readonly title: string
}>
