import { serializeStableValue } from "./ids/stable.ts"
import type { CollectionId, ComponentId, NormalizedStyleKey } from "./types.ts"
import { normalizeSegment } from "./values/normalize.ts"

/**
 * Creates a stable normalized cache key from arbitrary readonly input.
 */
export function createNormalizedStyleKey(parts: readonly unknown[]): NormalizedStyleKey {
	return serializeStableValue(parts) as NormalizedStyleKey
}

/**
 * Creates a stable component id from a short scope and local name.
 */
export function createComponentId(scope: string, name: string | number): ComponentId {
	return `${normalizeSegment(scope)}:${normalizeSegment(name)}` as ComponentId
}

/**
 * Creates a stable collection id from a short scope and local name.
 */
export function createCollectionId(scope: string, name: string | number): CollectionId {
	return `${normalizeSegment(scope)}:${normalizeSegment(name)}` as CollectionId
}
