import { useEffect, useRef, useState } from "react"

type PendingToggle = {
	readonly id: number
	readonly nextValue: boolean
}

function resolveLatestPendingToggle(pendingToggles: readonly PendingToggle[]) {
	return pendingToggles.at(-1)
}

function syncUncheckedState({
	committedCheckedRef,
	pendingCheckedRef,
	pendingTogglesRef,
	setInternalChecked
}: {
	readonly committedCheckedRef: {
		current: boolean
	}
	readonly pendingCheckedRef: {
		current: boolean
	}
	readonly pendingTogglesRef: {
		current: PendingToggle[]
	}
	readonly setInternalChecked: (checked: boolean) => void
}) {
	const nextChecked =
		resolveLatestPendingToggle(pendingTogglesRef.current)?.nextValue ?? committedCheckedRef.current

	pendingCheckedRef.current = nextChecked
	setInternalChecked(nextChecked)
}

function syncControlledToggleState({
	checked,
	committedCheckedRef,
	pendingCheckedRef,
	pendingTogglesRef,
	setInternalChecked
}: {
	readonly checked: boolean
	readonly committedCheckedRef: {
		current: boolean
	}
	readonly pendingCheckedRef: {
		current: boolean
	}
	readonly pendingTogglesRef: {
		current: PendingToggle[]
	}
	readonly setInternalChecked: (checked: boolean) => void
}) {
	committedCheckedRef.current = checked
	pendingCheckedRef.current = checked
	pendingTogglesRef.current = []
	setInternalChecked(checked)
}

function syncPendingToggleState({
	committedCheckedRef,
	internalChecked,
	pendingCheckedRef,
	pendingTogglesRef
}: {
	readonly committedCheckedRef: {
		current: boolean
	}
	readonly internalChecked: boolean
	readonly pendingCheckedRef: {
		current: boolean
	}
	readonly pendingTogglesRef: {
		current: PendingToggle[]
	}
}) {
	if (pendingTogglesRef.current.length > 0) {
		pendingCheckedRef.current =
			resolveLatestPendingToggle(pendingTogglesRef.current)?.nextValue ??
			committedCheckedRef.current
		return
	}

	committedCheckedRef.current = internalChecked
	pendingCheckedRef.current = internalChecked
}

function queuePendingToggle({
	nextToggleIdRef,
	nextValue,
	pendingCheckedRef,
	pendingTogglesRef
}: {
	readonly nextToggleIdRef: {
		current: number
	}
	readonly nextValue: boolean
	readonly pendingCheckedRef: {
		current: boolean
	}
	readonly pendingTogglesRef: {
		current: PendingToggle[]
	}
}) {
	const toggleId = nextToggleIdRef.current + 1
	nextToggleIdRef.current = toggleId
	pendingTogglesRef.current = [
		...pendingTogglesRef.current,
		{
			id: toggleId,
			nextValue
		}
	]
	pendingCheckedRef.current = nextValue
	return toggleId
}

function hasPendingToggle(
	pendingTogglesRef: {
		current: PendingToggle[]
	},
	toggleId: number
) {
	return pendingTogglesRef.current.some((entry) => entry.id === toggleId)
}

function settlePendingToggleFailure({
	committedCheckedRef,
	pendingCheckedRef,
	pendingTogglesRef,
	setInternalChecked,
	toggleId
}: {
	readonly committedCheckedRef: {
		current: boolean
	}
	readonly pendingCheckedRef: {
		current: boolean
	}
	readonly pendingTogglesRef: {
		current: PendingToggle[]
	}
	readonly setInternalChecked: (checked: boolean) => void
	readonly toggleId: number
}) {
	if (!hasPendingToggle(pendingTogglesRef, toggleId)) {
		return
	}

	pendingTogglesRef.current = pendingTogglesRef.current.filter((entry) => entry.id !== toggleId)
	syncUncheckedState({
		committedCheckedRef,
		pendingCheckedRef,
		pendingTogglesRef,
		setInternalChecked
	})
}

function settlePendingToggleSuccess({
	committedCheckedRef,
	nextValue,
	pendingCheckedRef,
	pendingTogglesRef,
	setInternalChecked,
	toggleId
}: {
	readonly committedCheckedRef: {
		current: boolean
	}
	readonly nextValue: boolean
	readonly pendingCheckedRef: {
		current: boolean
	}
	readonly pendingTogglesRef: {
		current: PendingToggle[]
	}
	readonly setInternalChecked: (checked: boolean) => void
	readonly toggleId: number
}) {
	if (!hasPendingToggle(pendingTogglesRef, toggleId)) {
		return
	}

	pendingTogglesRef.current = pendingTogglesRef.current.filter((entry) => entry.id > toggleId)
	committedCheckedRef.current = nextValue
	syncUncheckedState({
		committedCheckedRef,
		pendingCheckedRef,
		pendingTogglesRef,
		setInternalChecked
	})
}

function useControlledToggleSync({
	checked,
	committedCheckedRef,
	pendingCheckedRef,
	pendingTogglesRef,
	setInternalChecked
}: {
	readonly checked: boolean | undefined
	readonly committedCheckedRef: {
		current: boolean
	}
	readonly pendingCheckedRef: {
		current: boolean
	}
	readonly pendingTogglesRef: {
		current: PendingToggle[]
	}
	readonly setInternalChecked: (checked: boolean) => void
}) {
	useEffect(() => {
		if (checked === undefined) {
			return
		}

		syncControlledToggleState({
			checked,
			committedCheckedRef,
			pendingCheckedRef,
			pendingTogglesRef,
			setInternalChecked
		})
	}, [
		checked
	])
}

function usePendingToggleSync({
	checked,
	committedCheckedRef,
	internalChecked,
	pendingCheckedRef,
	pendingTogglesRef
}: {
	readonly checked: boolean | undefined
	readonly committedCheckedRef: {
		current: boolean
	}
	readonly internalChecked: boolean
	readonly pendingCheckedRef: {
		current: boolean
	}
	readonly pendingTogglesRef: {
		current: PendingToggle[]
	}
}) {
	useEffect(() => {
		if (checked !== undefined) {
			return
		}

		syncPendingToggleState({
			committedCheckedRef,
			internalChecked,
			pendingCheckedRef,
			pendingTogglesRef
		})
	}, [
		checked,
		internalChecked
	])
}

function createQueuedToggleActions({
	checked,
	committedCheckedRef,
	nextToggleIdRef,
	pendingCheckedRef,
	pendingTogglesRef,
	setInternalChecked
}: {
	readonly checked: boolean | undefined
	readonly committedCheckedRef: {
		current: boolean
	}
	readonly nextToggleIdRef: {
		current: number
	}
	readonly pendingCheckedRef: {
		current: boolean
	}
	readonly pendingTogglesRef: {
		current: PendingToggle[]
	}
	readonly setInternalChecked: (checked: boolean) => void
}) {
	const syncInternalChecked = checked === undefined ? setInternalChecked : () => undefined

	return {
		queueToggle: (nextValue: boolean) =>
			queuePendingToggle({
				nextToggleIdRef,
				nextValue,
				pendingCheckedRef,
				pendingTogglesRef
			}),
		settleToggleFailure: (toggleId: number) => {
			settlePendingToggleFailure({
				committedCheckedRef,
				pendingCheckedRef,
				pendingTogglesRef,
				setInternalChecked: syncInternalChecked,
				toggleId
			})
		},
		settleToggleSuccess: (toggleId: number, nextValue: boolean) => {
			settlePendingToggleSuccess({
				committedCheckedRef,
				nextValue,
				pendingCheckedRef,
				pendingTogglesRef,
				setInternalChecked: syncInternalChecked,
				toggleId
			})
		}
	}
}

function useQueuedToggleState(checked: boolean | undefined, defaultChecked: boolean | undefined) {
	const initialChecked = checked ?? defaultChecked ?? false
	const [internalChecked, setInternalChecked] = useState(initialChecked)
	const committedCheckedRef = useRef(initialChecked)
	const nextToggleIdRef = useRef(0)
	const pendingCheckedRef = useRef(initialChecked)
	const pendingTogglesRef = useRef<PendingToggle[]>([])

	useControlledToggleSync({
		checked,
		committedCheckedRef,
		pendingCheckedRef,
		pendingTogglesRef,
		setInternalChecked
	})
	usePendingToggleSync({
		checked,
		committedCheckedRef,
		internalChecked,
		pendingCheckedRef,
		pendingTogglesRef
	})

	return {
		currentChecked: checked ?? internalChecked,
		pendingCheckedRef,
		...createQueuedToggleActions({
			checked,
			committedCheckedRef,
			nextToggleIdRef,
			pendingCheckedRef,
			pendingTogglesRef,
			setInternalChecked
		})
	}
}

export { useQueuedToggleState }
