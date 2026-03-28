import { useInput } from "ink"
import type { Runtime } from "../../../runtime/types.ts"
import { handleVerticalNavigation } from "../../shared/collections.ts"
import { type PendingSelect, submitSelectChange } from "./selection.ts"
import type { SelectProps } from "./types.ts"

type SelectAction =
	| {
			readonly kind: "close" | "navigate" | "open" | "select"
	  }
	| {
			readonly kind: "skip"
	  }

type SelectRuntime = Pick<Runtime, "moveSelection" | "setSelection">

function resolveSelectAction({
	input,
	key,
	open
}: {
	readonly input: string
	readonly key: Parameters<Parameters<typeof useInput>[0]>[1]
	readonly open: boolean
}): SelectAction {
	if (!open && (key.return || input === " " || key.downArrow)) {
		return {
			kind: "open"
		}
	}

	if (!open) {
		return {
			kind: "skip"
		}
	}

	if (key.escape) {
		return {
			kind: "close"
		}
	}

	if (key.downArrow || key.upArrow) {
		return {
			kind: "navigate"
		}
	}

	if (key.return || input === " ") {
		return {
			kind: "select"
		}
	}

	return {
		kind: "skip"
	}
}

function createSelectInputHandler({
	active,
	collectionId,
	committedSelectedIdRef,
	focusSelectedId,
	nextSubmissionIdRef,
	onChange,
	open,
	pendingSelectionsRef,
	runtime,
	selectedId,
	setInternalSelectedId,
	setOpen,
	startTransition
}: {
	readonly active: boolean
	readonly collectionId: string
	readonly committedSelectedIdRef: {
		current: string | undefined
	}
	readonly focusSelectedId: string | undefined
	readonly nextSubmissionIdRef: {
		current: number
	}
	readonly onChange: SelectProps["onChange"]
	readonly open: boolean
	readonly pendingSelectionsRef: {
		current: PendingSelect[]
	}
	readonly runtime: SelectRuntime
	readonly selectedId: string | undefined
	readonly setInternalSelectedId: (selectedId: string | undefined) => void
	readonly setOpen: (open: boolean) => void
	readonly startTransition: (_callback: () => void) => void
}) {
	return (input: string, key: Parameters<Parameters<typeof useInput>[0]>[1]) => {
		if (!active) {
			return
		}

		const action = resolveSelectAction({
			input,
			key,
			open
		})
		if (action.kind === "skip") {
			return
		}

		if (action.kind === "open" || action.kind === "close") {
			startTransition(() => {
				setOpen(action.kind === "open")
			})
			return
		}

		if (action.kind === "navigate") {
			handleVerticalNavigation(true, collectionId, key, runtime)
			return
		}

		const nextSelectedId = focusSelectedId ?? selectedId
		if (nextSelectedId) {
			submitSelectChange({
				collectionId,
				committedSelectedIdRef,
				nextSelectedId,
				nextSubmissionIdRef,
				onChange,
				pendingSelectionsRef,
				runtime,
				setInternalSelectedId
			})
		}

		startTransition(() => {
			setOpen(false)
		})
	}
}

export function useSelectBindings({
	active,
	collectionId,
	committedSelectedIdRef,
	focusSelectedId,
	nextSubmissionIdRef,
	onChange,
	open,
	pendingSelectionsRef,
	runtime,
	selectedId,
	setInternalSelectedId,
	setOpen,
	startTransition
}: {
	readonly active: boolean
	readonly collectionId: string
	readonly committedSelectedIdRef: {
		current: string | undefined
	}
	readonly focusSelectedId: string | undefined
	readonly nextSubmissionIdRef: {
		current: number
	}
	readonly onChange: SelectProps["onChange"]
	readonly open: boolean
	readonly pendingSelectionsRef: {
		current: PendingSelect[]
	}
	readonly runtime: SelectRuntime
	readonly selectedId: string | undefined
	readonly setInternalSelectedId: (selectedId: string | undefined) => void
	readonly setOpen: (open: boolean) => void
	readonly startTransition: (_callback: () => void) => void
}) {
	useInput(
		createSelectInputHandler({
			active,
			collectionId,
			committedSelectedIdRef,
			focusSelectedId,
			nextSubmissionIdRef,
			onChange,
			open,
			pendingSelectionsRef,
			runtime,
			selectedId,
			setInternalSelectedId,
			setOpen,
			startTransition
		}),
		{
			isActive: active
		}
	)
}
