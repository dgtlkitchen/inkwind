import { useEffect, useId, useRef } from "react"
import { formatError } from "../../../errors/format.ts"
import { createCollectionId } from "../../../foundation/ids.ts"
import { Box } from "../../../primitives/box/Box.tsx"
import { Stack } from "../../../primitives/stack/Stack.tsx"
import { Text } from "../../../primitives/text/Text.tsx"
import { useRuntimeFocus } from "../../../runtime/focus/hooks.ts"
import { useCollectionNavigation } from "../../../runtime/keyboard/hooks.ts"
import { useFocusState, useInkwindRuntime } from "../../../runtime/provider/hooks.ts"
import { runTableSelect } from "./errors.ts"
import type { TableProps } from "./types.ts"

function syncTableCollection(
	activeRowId: string | undefined,
	collectionId: string,
	rows: TableProps["rows"],
	runtime: ReturnType<typeof useInkwindRuntime>
) {
	runtime.registerCollection(
		collectionId,
		rows.map((row) => ({
			id: row.id
		}))
	)

	if (activeRowId) {
		runtime.setSelection(collectionId, activeRowId)
	}
}

function resolveTableSelectionId(rows: TableProps["rows"], selectedId: string | undefined) {
	if (rows.some((row) => row.id === selectedId)) {
		return selectedId
	}

	return rows[0]?.id
}

function reportTableError(error: Parameters<typeof formatError>[0]) {
	process.stderr.write(`${formatError(error)}\n`)
}

function submitTableRow(
	activeRow: TableProps["rows"][number] | undefined,
	onSelect: TableProps["onSelect"]
) {
	runTableSelect(onSelect, activeRow).match(
		() => undefined,
		(error) => {
			reportTableError(error)
		}
	)
}

function TableHeader({ columns }: { readonly columns: TableProps["columns"] }) {
	return (
		<Box
			style={{
				gap: "2"
			}}>
			{columns.map((column) => (
				<Box
					key={column.id}
					style={{
						width: column.width
					}}>
					<Text
						style={{
							bold: true
						}}>
						{column.label}
					</Text>
				</Box>
			))}
		</Box>
	)
}

function renderTableCellContent(
	cell: TableProps["rows"][number]["cells"][number],
	selected: boolean
) {
	return typeof cell === "string" || typeof cell === "number" ? (
		<Text
			style={{
				color: selected ? "accentContrast" : "text"
			}}>
			{cell}
		</Text>
	) : (
		cell
	)
}

function TableBody({
	activeRowId,
	columns,
	rows
}: {
	readonly activeRowId: string | undefined
	readonly columns: TableProps["columns"]
	readonly rows: TableProps["rows"]
}) {
	return rows.map((row) => {
		const selected = row.id === activeRowId
		return (
			<Box
				key={row.id}
				style={{
					background: selected ? "accent" : "canvas",
					paddingX: "1"
				}}>
				<Box
					style={{
						gap: "2"
					}}>
					{row.cells.map((cell, index) => (
						<Box
							key={`${row.id}:${columns[index]?.id ?? index}`}
							style={{
								width: columns[index]?.width
							}}>
							{renderTableCellContent(cell, selected)}
						</Box>
					))}
				</Box>
			</Box>
		)
	})
}

/**
 * Table with runtime-backed row selection and keyboard navigation.
 */
export function Table({
	active = true,
	columns,
	defaultSelectedId,
	onSelect,
	rows,
	style
}: TableProps) {
	const runtime = useInkwindRuntime()
	const collectionSeed = useId()
	const collectionId = useRef(createCollectionId("table", collectionSeed)).current
	const focusState = useFocusState(collectionId)
	const focus = useRuntimeFocus({
		active,
		autoFocus: active,
		collectionId,
		id: collectionId
	})
	const activeRowId = resolveTableSelectionId(rows, focusState.selectedId ?? defaultSelectedId)
	const activeRow = rows.find((row) => row.id === activeRowId)

	useEffect(() => {
		syncTableCollection(activeRowId, collectionId, rows, runtime)
	}, [
		activeRowId,
		collectionId,
		rows,
		runtime
	])

	useCollectionNavigation({
		active: active && focus.isFocused,
		collectionId,
		onActivate: () => submitTableRow(activeRow, onSelect),
		orientation: "vertical"
	})

	return (
		<Stack
			style={{
				...style,
				gap: "1"
			}}>
			<Box
				style={{
					border: {
						color: "border",
						style: "single"
					},
					paddingX: "1",
					paddingY: "1"
				}}>
				<Stack
					style={{
						gap: "1"
					}}>
					<TableHeader columns={columns} />
					<TableBody
						activeRowId={activeRowId}
						columns={columns}
						rows={rows}
					/>
				</Stack>
			</Box>
		</Stack>
	)
}

export { resolveTableSelectionId, submitTableRow }
