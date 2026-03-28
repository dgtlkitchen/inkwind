import { err } from "neverthrow"
import { createAppError } from "../../errors/create.ts"
import type { CompilerError } from "./types.ts"

/**
 * Creates a compiler-scoped error payload.
 */
export function createCompilerError(
	code: CompilerError["code"],
	message: string,
	context?: Record<string, unknown>
): CompilerError {
	return createAppError({
		code,
		context,
		message,
		module: "compiler"
	}) as CompilerError
}

export function errCompiler(
	code: CompilerError["code"],
	message: string,
	context?: Record<string, unknown>
) {
	return err(createCompilerError(code, message, context))
}
