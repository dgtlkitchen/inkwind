import { Box, Stack, Text } from "inkwind"
import { Section } from "../blocks/Section.tsx"

const rows = Array.from(
	{
		length: 12
	},
	(_, index) => ({
		id: `perf-${index + 1}`,
		label: `Row ${index + 1}`
	})
)

export function PerfBoard() {
	return (
		<Section
			description="A lightweight stress page for list rendering and repeated typed style compilation."
			title="Perf">
			<Stack
				style={{
					gap: "1"
				}}>
				{rows.map((row, index) => (
					<Box
						key={row.id}
						style={{
							background: index % 2 === 0 ? "surfaceRaised" : "canvas",
							border: {
								color: "border",
								style: "single"
							},
							paddingX: "1"
						}}>
						<Text>{row.label}</Text>
					</Box>
				))}
			</Stack>
		</Section>
	)
}
