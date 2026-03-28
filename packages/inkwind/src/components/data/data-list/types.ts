import type { ReactNode } from "react"
import type { BaseStyle } from "../../../styling/types/index.ts"

export type DataListItem = {
	readonly id: string
	readonly label: ReactNode
	readonly value: ReactNode
}

export type DataListProps = {
	readonly items: readonly DataListItem[]
	readonly style?: BaseStyle
}
