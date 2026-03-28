import { useEffect, useRef, useState, useTransition } from "react"
import { formatError } from "../../../errors/format.ts"
import { Stack } from "../../../primitives/stack/Stack.tsx"
import { Text } from "../../../primitives/text/Text.tsx"
import { Command } from "../../navigation/command/Command.tsx"
import { runComboboxChange } from "./errors.ts"
import type { ComboboxProps } from "./types.ts"

type PendingComboboxSelection = {
	readonly label: string
	readonly submissionId: number
}

function reportComboboxError(error: Parameters<typeof formatError>[0]) {
	process.stderr.write(`${formatError(error)}\n`)
}

function hasPendingComboboxSelection(
	pendingSelectionsRef: {
		current: PendingComboboxSelection[]
	},
	submissionId: number
) {
	return pendingSelectionsRef.current.some((entry) => entry.submissionId === submissionId)
}

function queueComboboxSelection({
	item,
	nextSubmissionIdRef,
	pendingSelectionsRef
}: {
	readonly item: {
		readonly id: string
		readonly label: string
	}
	readonly nextSubmissionIdRef: {
		current: number
	}
	readonly pendingSelectionsRef: {
		current: PendingComboboxSelection[]
	}
}) {
	const submissionId = nextSubmissionIdRef.current + 1
	nextSubmissionIdRef.current = submissionId
	pendingSelectionsRef.current = [
		...pendingSelectionsRef.current,
		{
			label: item.label,
			submissionId
		}
	]
	return submissionId
}

function settleComboboxFailure({
	committedQueryRef,
	pendingSelectionsRef,
	query,
	setInternalQuery,
	startTransition,
	submissionId
}: {
	readonly committedQueryRef: {
		current: string
	}
	readonly pendingSelectionsRef: {
		current: PendingComboboxSelection[]
	}
	readonly query: ComboboxProps["query"]
	readonly setInternalQuery: (query: string) => void
	readonly startTransition: ReturnType<typeof useTransition>[1]
	readonly submissionId: number
}) {
	if (!hasPendingComboboxSelection(pendingSelectionsRef, submissionId)) {
		return
	}

	pendingSelectionsRef.current = pendingSelectionsRef.current.filter(
		(entry) => entry.submissionId !== submissionId
	)
	if (query !== undefined || pendingSelectionsRef.current.length > 0) {
		return
	}

	startTransition(() => {
		setInternalQuery(committedQueryRef.current)
	})
}

function settleComboboxSuccess({
	committedQueryRef,
	item,
	pendingSelectionsRef,
	query,
	setInternalQuery,
	startTransition,
	submissionId
}: {
	readonly committedQueryRef: {
		current: string
	}
	readonly item: {
		readonly id: string
		readonly label: string
	}
	readonly pendingSelectionsRef: {
		current: PendingComboboxSelection[]
	}
	readonly query: ComboboxProps["query"]
	readonly setInternalQuery: (query: string) => void
	readonly startTransition: ReturnType<typeof useTransition>[1]
	readonly submissionId: number
}) {
	if (!hasPendingComboboxSelection(pendingSelectionsRef, submissionId)) {
		return
	}

	pendingSelectionsRef.current = pendingSelectionsRef.current.filter(
		(entry) => entry.submissionId > submissionId
	)
	committedQueryRef.current = item.label
	if (query !== undefined || pendingSelectionsRef.current.length > 0) {
		return
	}

	startTransition(() => {
		setInternalQuery(item.label)
	})
}

function submitComboboxChange({
	committedQueryRef,
	item,
	nextSubmissionIdRef,
	onChange,
	pendingSelectionsRef,
	query,
	setInternalQuery,
	startTransition
}: {
	readonly committedQueryRef: {
		current: string
	}
	readonly item: {
		readonly id: string
		readonly label: string
	}
	readonly nextSubmissionIdRef: {
		current: number
	}
	readonly onChange: ComboboxProps["onChange"]
	readonly pendingSelectionsRef: {
		current: PendingComboboxSelection[]
	}
	readonly query: ComboboxProps["query"]
	readonly setInternalQuery: (query: string) => void
	readonly startTransition: ReturnType<typeof useTransition>[1]
}) {
	const submissionId = queueComboboxSelection({
		item,
		nextSubmissionIdRef,
		pendingSelectionsRef
	})

	runComboboxChange(onChange, item.id).match(
		() => {
			settleComboboxSuccess({
				committedQueryRef,
				item,
				pendingSelectionsRef,
				query,
				setInternalQuery,
				startTransition,
				submissionId
			})
		},
		(error) => {
			settleComboboxFailure({
				committedQueryRef,
				pendingSelectionsRef,
				query,
				setInternalQuery,
				startTransition,
				submissionId
			})
			reportComboboxError(error)
		}
	)
}

function resolveCommandItems(options: ComboboxProps["options"]) {
	return options.map((option) => ({
		detail: option.detail,
		id: option.id,
		keywords: option.keywords,
		label: option.label
	}))
}

function useComboboxState({ defaultQuery, query }: Pick<ComboboxProps, "defaultQuery" | "query">) {
	const [internalQuery, setInternalQuery] = useState(defaultQuery ?? "")
	const [, startTransition] = useTransition()
	const committedQueryRef = useRef(query ?? defaultQuery ?? "")
	const nextSubmissionIdRef = useRef(0)
	const pendingSelectionsRef = useRef<PendingComboboxSelection[]>([])
	const currentQuery = query ?? internalQuery

	useEffect(() => {
		if (query !== undefined) {
			committedQueryRef.current = query
			pendingSelectionsRef.current = []
			setInternalQuery(query)
			return
		}

		if (pendingSelectionsRef.current.length === 0) {
			committedQueryRef.current = internalQuery
		}
	}, [
		internalQuery,
		query
	])

	return {
		committedQueryRef,
		currentQuery,
		nextSubmissionIdRef,
		pendingSelectionsRef,
		setInternalQuery,
		startTransition
	}
}

export function Combobox({
	active = true,
	defaultQuery,
	onChange,
	options,
	placeholder = "Filter options",
	query,
	style
}: ComboboxProps) {
	const {
		committedQueryRef,
		currentQuery,
		nextSubmissionIdRef,
		pendingSelectionsRef,
		setInternalQuery,
		startTransition
	} = useComboboxState({
		defaultQuery,
		query
	})

	return (
		<Stack
			style={{
				...style,
				gap: "1"
			}}>
			<Command
				active={active}
				items={resolveCommandItems(options)}
				onQueryChange={(nextQuery) => {
					if (query === undefined) {
						startTransition(() => {
							setInternalQuery(nextQuery)
						})
					}
				}}
				onSelect={(item) => {
					submitComboboxChange({
						committedQueryRef,
						item,
						nextSubmissionIdRef,
						onChange,
						pendingSelectionsRef,
						query,
						setInternalQuery,
						startTransition
					})
				}}
				placeholder={placeholder}
				query={currentQuery}
			/>
			<Text
				style={{
					color: "textMuted"
				}}>
				Type to filter, then press Enter to commit the highlighted option.
			</Text>
		</Stack>
	)
}
