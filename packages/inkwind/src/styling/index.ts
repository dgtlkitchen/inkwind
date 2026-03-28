export { createCompileCache } from "./compiler/cache.ts"
export {
	compileRecipe,
	compileStyle,
	compileToInkProps
} from "./compiler/compile.ts"
export type {
	CompileCache,
	CompileDiagnostic,
	CompiledStyle,
	CompileInput,
	CompileRecipeInput,
	CompilerError
} from "./compiler/types.ts"
export { normalizeStyle } from "./normalize/index.ts"
export {
	createRecipe,
	createRecipe as defineRecipe,
	mergeRecipeStyle,
	resolveRecipe,
	useRecipeStyle
} from "./recipes/index.ts"
export { splitBoxTextStyle } from "./style/index.ts"
export type {
	BaseStyle,
	BorderValue,
	BoxStyle,
	FlexStyle,
	InkWrapMode,
	NormalizedStyle,
	RecipeConfig,
	RecipeDefinition,
	RecipeSelection,
	RecipeTarget,
	StyleInput,
	StyleTarget,
	StylingError,
	StylingErrorCode,
	StylingResult,
	TextStyle,
	TruncateMode,
	VariantInput,
	WrapMode
} from "./types/index.ts"
export type { VariantSchema, VariantSelection } from "./variants/index.ts"
export { createVariantSchema } from "./variants/index.ts"
