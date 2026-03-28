/**
 * Canonical variant schema shape used by recipe definitions.
 */
export type VariantSchema = Record<string, readonly string[]>

/**
 * Freezes a variant schema while preserving literal unions for consumers.
 */
export function createVariantSchema<const Schema extends VariantSchema>(schema: Schema): Schema {
	return schema
}

export type VariantSelection<Schema extends VariantSchema> = Partial<{
	readonly [Key in keyof Schema]: Schema[Key][number]
}>
