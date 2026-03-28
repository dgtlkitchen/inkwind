/**
 * Shared branded primitive helper used across cache, runtime, and component ids.
 */
export type Brand<Value, Name extends string> = Value & {
	readonly __brand: Name
}

/**
 * Stable cache key for normalized style input.
 */
export type NormalizedStyleKey = Brand<string, "NormalizedStyleKey">

/**
 * Stable component identity used by runtime services.
 */
export type ComponentId = Brand<string, "ComponentId">

/**
 * Stable collection identity used by ordered runtime collections.
 */
export type CollectionId = Brand<string, "CollectionId">
