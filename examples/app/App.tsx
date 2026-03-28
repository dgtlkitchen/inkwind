import { useInput } from "ink"
import type { CommandItem, TableRow } from "inkwind"
import { Box, createTheme, InkwindProvider, Stack, Text } from "inkwind"
import { useState } from "react"
import { ComponentsPage } from "../pages/ComponentsPage.tsx"
import { OverlaysPage } from "../pages/OverlaysPage.tsx"
import { PrimitivesPage } from "../pages/PrimitivesPage.tsx"
import { PerfBoard } from "../perf/PerfBoard.tsx"

export function App() {
	const [commandQuery, setCommandQuery] = useState("")
	const [dialogOpen, setDialogOpen] = useState(false)
	const [popoverOpen, setPopoverOpen] = useState(true)
	const [tooltipOpen, setTooltipOpen] = useState(true)
	const [status, setStatus] = useState("Press d, p, or t to toggle overlays.")

	useInput((input) => {
		if (input === "d") {
			setDialogOpen((current) => !current)
		} else if (input === "p") {
			setPopoverOpen((current) => !current)
		} else if (input === "t") {
			setTooltipOpen((current) => !current)
		}
	})

	return (
		<InkwindProvider
			animation={{
				maxFps: 30
			}}
			theme={createTheme({
				colors: {
					accent: "cyan",
					border: "blue",
					surfaceRaised: "gray"
				}
			})}>
			<Box
				style={{
					paddingX: "1",
					paddingY: "1"
				}}>
				<Stack
					style={{
						gap: "1"
					}}>
					<Text
						style={{
							bold: true
						}}>
						inkwind Plan 00 Showcase
					</Text>
					<Text
						style={{
							color: "textMuted"
						}}>
						{status}
					</Text>
					<PrimitivesPage />
					<ComponentsPage
						commandQuery={commandQuery}
						dialogOpen={dialogOpen}
						onCommandChange={setCommandQuery}
						onCommandSelect={(item: CommandItem) => setStatus(`Selected command: ${item.label}`)}
						onPrimaryPress={() => setDialogOpen((current) => !current)}
						onRowSelect={(row: TableRow) => setStatus(`Selected table row: ${row.id}`)}
					/>
					<OverlaysPage
						dialogOpen={dialogOpen}
						popoverOpen={popoverOpen}
						tooltipOpen={tooltipOpen}
					/>
					<PerfBoard />
				</Stack>
			</Box>
		</InkwindProvider>
	)
}
