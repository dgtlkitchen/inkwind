import { formatError } from "../../../errors/format.ts"
import type { Runtime } from "../../../runtime/types.ts"
import { runSelectChange } from "./errors.ts"
import type { SelectProps } from "./types.ts"

type PendingSelect = {
	readonly selectedId: string
	readonly submissionId: number
}

type PendingSelectionsRef = {
	current: PendingSelect[]
}

type SelectedIdRef = {
	current: string | undefined
}

type SelectRuntime = Pick<Runtime, "setSelection">

function reportSelectError(error: Parameters<typeof formatError>[0]) {
	process.stderr.write(`${formatError(error)}\n`)
}

function hasQueuedSelect(pendingSelectionsRef: PendingSelectionsRef, submissionId: number) {
	return pendingSelectionsRef.current.some((entry) => entry.submissionId === submissionId)
}

function resolveQueuedSelectId(
	pendingSelections: readonly PendingSelect[],
	committedSelectedId: string | undefined
) {
	return pendingSelections.at(-1)?.selectedId ?? committedSelectedId
}

function syncQueuedSelectState({
	collectionId,
	committedSelectedIdRef,
	pendingSelectionsRef,
	runtime,
	setInternalSelectedId
}: {
	readonly collectionId: string
	readonly committedSelectedIdRef: SelectedIdRef
	readonly pendingSelectionsRef: PendingSelectionsRef
	readonly runtime: SelectRuntime
	readonly setInternalSelectedId: (selectedId: string | undefined) => void
}) {
	const nextSelectedId = resolveQueuedSelectId(
		pendingSelectionsRef.current,
		committedSelectedIdRef.current
	)

	setInternalSelectedId(nextSelectedId)
	if (nextSelectedId) {
		runtime.setSelection(collectionId, nextSelectedId)
	}
}

function queueSelectSubmission({
	collectionId,
	nextSelectedId,
	nextSubmissionIdRef,
	pendingSelectionsRef,
	runtime,
	setInternalSelectedId
}: {
	readonly collectionId: string
	readonly nextSelectedId: string
	readonly nextSubmissionIdRef: {
		current: number
	}
	readonly pendingSelectionsRef: PendingSelectionsRef
	readonly runtime: SelectRuntime
	readonly setInternalSelectedId: (selectedId: string | undefined) => void
}) {
	const submissionId = nextSubmissionIdRef.current + 1
	nextSubmissionIdRef.current = submissionId
	pendingSelectionsRef.current = [
		...pendingSelectionsRef.current,
		{
			selectedId: nextSelectedId,
			submissionId
		}
	]
	setInternalSelectedId(nextSelectedId)
	runtime.setSelection(collectionId, nextSelectedId)
	return submissionId
}

function settleSelectFailure({
	collectionId,
	committedSelectedIdRef,
	pendingSelectionsRef,
	runtime,
	setInternalSelectedId,
	submissionId
}: {
	readonly collectionId: string
	readonly committedSelectedIdRef: SelectedIdRef
	readonly pendingSelectionsRef: PendingSelectionsRef
	readonly runtime: SelectRuntime
	readonly setInternalSelectedId: (selectedId: string | undefined) => void
	readonly submissionId: number
}) {
	if (!hasQueuedSelect(pendingSelectionsRef, submissionId)) {
		return
	}

	pendingSelectionsRef.current = pendingSelectionsRef.current.filter(
		(entry) => entry.submissionId !== submissionId
	)
	syncQueuedSelectState({
		collectionId,
		committedSelectedIdRef,
		pendingSelectionsRef,
		runtime,
		setInternalSelectedId
	})
}

function settleSelectSuccess({
	collectionId,
	committedSelectedIdRef,
	nextSelectedId,
	pendingSelectionsRef,
	runtime,
	setInternalSelectedId,
	submissionId
}: {
	readonly collectionId: string
	readonly committedSelectedIdRef: SelectedIdRef
	readonly nextSelectedId: string
	readonly pendingSelectionsRef: PendingSelectionsRef
	readonly runtime: SelectRuntime
	readonly setInternalSelectedId: (selectedId: string | undefined) => void
	readonly submissionId: number
}) {
	if (!hasQueuedSelect(pendingSelectionsRef, submissionId)) {
		return
	}

	pendingSelectionsRef.current = pendingSelectionsRef.current.filter(
		(entry) => entry.submissionId > submissionId
	)
	committedSelectedIdRef.current = nextSelectedId
	syncQueuedSelectState({
		collectionId,
		committedSelectedIdRef,
		pendingSelectionsRef,
		runtime,
		setInternalSelectedId
	})
}

function submitSelectChange({
	collectionId,
	committedSelectedIdRef,
	nextSelectedId,
	nextSubmissionIdRef,
	onChange,
	pendingSelectionsRef,
	runtime,
	setInternalSelectedId
}: {
	readonly collectionId: string
	readonly committedSelectedIdRef: SelectedIdRef
	readonly nextSelectedId: string
	readonly nextSubmissionIdRef: {
		current: number
	}
	readonly onChange: SelectProps["onChange"]
	readonly pendingSelectionsRef: PendingSelectionsRef
	readonly runtime: SelectRuntime
	readonly setInternalSelectedId: (selectedId: string | undefined) => void
}) {
	const submissionId = queueSelectSubmission({
		collectionId,
		nextSelectedId,
		nextSubmissionIdRef,
		pendingSelectionsRef,
		runtime,
		setInternalSelectedId
	})

	runSelectChange(onChange, nextSelectedId).match(
		() => {
			settleSelectSuccess({
				collectionId,
				committedSelectedIdRef,
				nextSelectedId,
				pendingSelectionsRef,
				runtime,
				setInternalSelectedId,
				submissionId
			})
		},
		(error) => {
			settleSelectFailure({
				collectionId,
				committedSelectedIdRef,
				pendingSelectionsRef,
				runtime,
				setInternalSelectedId,
				submissionId
			})
			reportSelectError(error)
		}
	)
}

export type { PendingSelect }
export { submitSelectChange }
