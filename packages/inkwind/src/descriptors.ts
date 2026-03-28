/**
 * Lightweight descriptor helper for installable primitives.
 */
export type PrimitiveDescriptor<Props> = {
	readonly displayName: string
	readonly props: readonly (keyof Props)[]
}

/**
 * Lightweight descriptor helper for installable components.
 */
export type ComponentDescriptor<Props> = {
	readonly displayName: string
	readonly props: readonly (keyof Props)[]
}

export function definePrimitive<Props>(
	descriptor: PrimitiveDescriptor<Props>
): PrimitiveDescriptor<Props> {
	return descriptor
}

export function defineComponent<Props>(
	descriptor: ComponentDescriptor<Props>
): ComponentDescriptor<Props> {
	return descriptor
}
