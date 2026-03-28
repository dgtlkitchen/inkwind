import type { ReactNode } from "react"
import type { BaseStyle } from "../../../styling/types/index.ts"

export type DescriptionListItem = {
	readonly description: ReactNode
	readonly id: string
	readonly term: ReactNode
}

export type DescriptionListProps = {
	readonly items: readonly DescriptionListItem[]
	readonly style?: BaseStyle
}
