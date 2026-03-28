import { type Key, useInput } from "ink"
import type { Result } from "neverthrow"
import { formatError } from "../../errors/format.ts"
import { useInkwindRuntime } from "../provider/hooks.ts"
import type { PressIntent, RuntimeError } from "../types.ts"

type CollectionNavigationOptions = {
	readonly active: boolean
	readonly collectionId: string
	readonly onActivate?: () => void
	readonly onDismiss?: () => void
	readonly orientation: "horizontal" | "vertical"
}

type PressOptions = {
	readonly active: boolean
	readonly onIntent: (intent: PressIntent) => void
}

function writeRuntimeError(message: string) {
	process.stderr.write(`${message}\n`)
}

function reportRuntimeError(result: Result<unknown, RuntimeError>) {
	if (result.isErr()) {
		writeRuntimeError(formatError(result.error))
	}
}

/**
 * Registers shared keyboard navigation for one runtime-backed collection.
 */
export function useCollectionNavigation({
	active,
	collectionId,
	onActivate,
	onDismiss,
	orientation
}: CollectionNavigationOptions) {
	const runtime = useInkwindRuntime()

	useInput(
		(input, key: Key) => {
			if (!active) {
				return
			}

			const binding = runtime.services.keyboard.resolveCollectionBinding(
				input,
				key as unknown as Record<string, boolean | undefined>,
				orientation
			)
			if (binding === "move-next") {
				reportRuntimeError(runtime.services.collections.moveSelection(collectionId, 1))
				return
			}

			if (binding === "move-previous") {
				reportRuntimeError(runtime.services.collections.moveSelection(collectionId, -1))
				return
			}

			if (binding === "activate") {
				onActivate?.()
				return
			}

			if (binding === "dismiss") {
				onDismiss?.()
			}
		},
		{
			isActive: active
		}
	)
}

/**
 * Registers shared keyboard press semantics for one interactive surface.
 */
export function useRuntimePress({ active, onIntent }: PressOptions) {
	const runtime = useInkwindRuntime()

	useInput(
		(input, key: Key) => {
			if (!active) {
				return
			}

			const intent = runtime.services.keyboard.resolvePressIntent(
				input,
				key as unknown as Record<string, boolean | undefined>
			)
			if (intent) {
				onIntent(intent)
			}
		},
		{
			isActive: active
		}
	)
}
