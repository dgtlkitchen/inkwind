import type { Runtime, RuntimeErrorCode } from "../../../../src/runtime/types.ts"

type RuntimeBoundaryCase = {
	readonly expectedCode: RuntimeErrorCode
	readonly name: string
	readonly runtime: Runtime | undefined
}

function createRuntimeBoundaryCases(): RuntimeBoundaryCase[] {
	return [
		{
			expectedCode: "runtime_provider_missing",
			name: "resolveRuntimeContext returns a typed runtime error instead of throwing",
			runtime: undefined
		}
	]
}

export { createRuntimeBoundaryCases }
