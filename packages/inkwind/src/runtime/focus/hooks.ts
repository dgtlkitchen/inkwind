import { useFocus } from "ink"
import type { Result } from "neverthrow"
import { useEffect, useRef } from "react"
import { formatError } from "../../errors/format.ts"
import { useInkwindRuntime } from "../provider/hooks.ts"
import type { RuntimeError } from "../types.ts"

type RuntimeFocusOptions = {
	readonly active: boolean
	readonly autoFocus?: boolean
	readonly collectionId?: string
	readonly id: string
}

function writeRuntimeError(message: string) {
	process.stderr.write(`${message}\n`)
}

function reportResult(result: Result<unknown, RuntimeError>) {
	if (result.isErr()) {
		writeRuntimeError(formatError(result.error))
	}
}

/**
 * Bridges Ink focus management into the shared runtime focus store.
 */
export function useRuntimeFocus({ active, autoFocus, collectionId, id }: RuntimeFocusOptions) {
	const runtime = useInkwindRuntime()
	const hasFocusedActiveMountRef = useRef(false)
	const shouldAutoFocus = Boolean(autoFocus && active && !hasFocusedActiveMountRef.current)
	const focus = useFocus({
		autoFocus: shouldAutoFocus,
		id,
		isActive: active
	})

	useEffect(() => {
		hasFocusedActiveMountRef.current = active
	}, [
		active
	])

	useEffect(() => {
		reportResult(
			runtime.services.focus.register({
				active,
				collectionId,
				id
			})
		)

		return () => {
			reportResult(runtime.services.focus.unregister(id))
		}
	}, [
		active,
		collectionId,
		id,
		runtime
	])

	useEffect(() => {
		reportResult(runtime.services.focus.sync(id, focus.isFocused))
	}, [
		focus.isFocused,
		id,
		runtime
	])

	return focus
}
