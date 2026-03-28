import type { AppError, AppResult, AppResultAsync } from "../../../errors/types.ts"
import type { BoxStyle } from "../../../styling/types/index.ts"

export type CommandItem = {
	readonly detail?: string
	readonly id: string
	readonly keywords?: readonly string[]
	readonly label: string
}

export type CommandErrorCode = "command_query_change_failed" | "command_select_failed"

export type CommandErrorContext = {
	readonly itemId?: string
	readonly query?: string
}

export type CommandError = AppError & {
	readonly code: CommandErrorCode
	readonly context?: CommandErrorContext
	readonly module: "command"
}

export type CommandResult<Value> = AppResult<Value, CommandError>

export type CommandResultAsync<Value> = AppResultAsync<Value, CommandError>

export type CommandProps = {
	readonly active?: boolean
	readonly defaultQuery?: string
	readonly items: readonly CommandItem[]
	readonly onQueryChange?: (query: string) => void
	readonly onSelect?: (item: CommandItem) => void
	readonly placeholder?: string
	readonly query?: string
	readonly style?: BoxStyle
}
