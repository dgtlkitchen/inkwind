import type { ReactNode } from "react"
import type { AppError, AppResult, AppResultAsync } from "../../../errors/types.ts"
import type { BoxStyle } from "../../../styling/types/index.ts"

export type TableColumn = {
	readonly id: string
	readonly label: string
	readonly width?: number
}

export type TableRow = {
	readonly cells: readonly ReactNode[]
	readonly id: string
}

export type TableErrorCode = "table_select_failed"

export type TableErrorContext = {
	readonly rowId: string
}

export type TableError = AppError & {
	readonly code: TableErrorCode
	readonly context?: TableErrorContext
	readonly module: "table"
}

export type TableResult<Value> = AppResult<Value, TableError>

export type TableResultAsync<Value> = AppResultAsync<Value, TableError>

export type TableProps = {
	readonly active?: boolean
	readonly columns: readonly TableColumn[]
	readonly defaultSelectedId?: string
	readonly onSelect?: (row: TableRow) => void
	readonly rows: readonly TableRow[]
	readonly style?: BoxStyle
}
