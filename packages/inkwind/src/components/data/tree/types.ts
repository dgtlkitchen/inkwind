import type { AppError, AppResult, AppResultAsync } from "../../../errors/types.ts"
import type { BaseStyle } from "../../../styling/types/index.ts"

export type TreeItem = {
	readonly children?: readonly TreeItem[]
	readonly disabled?: boolean
	readonly id: string
	readonly label: string
}

export type TreeErrorCode = "tree_expand_failed" | "tree_select_failed"

export type TreeErrorContext = {
	readonly id: string
	readonly phase: "expand" | "select"
}

export type TreeError = AppError & {
	readonly code: TreeErrorCode
	readonly context?: TreeErrorContext
	readonly module: "tree"
}

export type TreeResult<Value> = AppResult<Value, TreeError>

export type TreeResultAsync<Value> = AppResultAsync<Value, TreeError>

export type TreeProps = {
	readonly active?: boolean
	readonly defaultExpandedIds?: readonly string[]
	readonly defaultSelectedId?: string
	readonly items: readonly TreeItem[]
	readonly onExpandedChange?: (expandedIds: readonly string[]) => void
	readonly onSelect?: (id: string) => void
	readonly selectedId?: string
	readonly style?: BaseStyle
}
