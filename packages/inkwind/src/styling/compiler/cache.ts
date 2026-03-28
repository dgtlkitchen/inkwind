import type { NormalizedStyleKey } from "../../foundation/types.ts"
import type { CompileCache, CompiledStyle } from "./types.ts"

/**
 * Creates the compiler-owned cache for normalized compile output.
 */
export function createCompileCache(): CompileCache {
	const cache = new Map<NormalizedStyleKey, CompiledStyle>()

	return {
		clear: () => cache.clear(),
		get: (key) => cache.get(key),
		set: (key, value) => {
			cache.set(key, value)
			return value
		}
	}
}
