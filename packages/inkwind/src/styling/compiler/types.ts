import type { Box as InkBox, Text as InkText } from "ink"
import type { ComponentProps } from "react"
import type { AppError, AppResult } from "../../errors/types.ts"
import type { NormalizedStyleKey } from "../../foundation/types.ts"
import type { InkwindTheme } from "../../tokens/types.ts"
import type {
	BoxStyle,
	NormalizedStyle,
	RecipeDefinition,
	RecipeSelection,
	StyleInput,
	StyleTarget,
	TextStyle
} from "../types/index.ts"

type CompileInputMap = {
	readonly box: {
		readonly semanticStyle?: BoxStyle
		readonly style?: BoxStyle
		readonly target: "box"
		readonly theme: InkwindTheme
	}
	readonly text: {
		readonly semanticStyle?: TextStyle
		readonly style?: TextStyle
		readonly target: "text"
		readonly theme: InkwindTheme
	}
}

export type InkBoxProps = Omit<ComponentProps<typeof InkBox>, "children">

export type InkTextProps = Omit<ComponentProps<typeof InkText>, "children">

export type CompileDiagnostic = {
	readonly code: "compiler_compile_error" | "compiler_semantic_override"
	readonly field: string
	readonly message: string
	readonly severity: "error" | "warn"
}

export type CompiledStyle<Target extends StyleTarget = StyleTarget> = {
	readonly boxProps?: InkBoxProps
	readonly diagnostics: readonly CompileDiagnostic[]
	readonly key: NormalizedStyleKey
	readonly normalized: NormalizedStyle<Target>
	readonly textProps?: InkTextProps
}

export type CompileInput<Target extends StyleTarget = StyleTarget> = CompileInputMap[Target]

export type CompileRecipeInput<
	Target extends StyleTarget = "box",
	Variants extends Record<string, readonly string[]> = Record<string, readonly string[]>
> = CompileInput<Target> & {
	readonly recipe: RecipeDefinition<Target, Variants>
	readonly recipeStyle?: StyleInput<Target>
	readonly selection?: RecipeSelection<Variants>
}

export type CompileCache = {
	readonly clear: () => void
	readonly get: (key: NormalizedStyleKey) => CompiledStyle | undefined
	readonly set: (key: NormalizedStyleKey, value: CompiledStyle) => CompiledStyle
}

export type CompilerErrorCode =
	| "compiler_invalid_style"
	| "compiler_missing_recipe"
	| "compiler_unsupported_target"

export type CompilerError = AppError & {
	readonly code: CompilerErrorCode
	readonly module: "compiler"
}

export type CompileResult<Value> = AppResult<Value, CompilerError>
