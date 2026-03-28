/**
 * Plain object shape used by low-level normalization utilities.
 */
export type RecordValue = Record<string, unknown>

/**
 * Small helper for dictionaries with optional keys.
 */
export type PartialRecord<Key extends PropertyKey, Value> = Partial<Record<Key, Value>>
