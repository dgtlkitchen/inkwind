import { Box, Dialog, Popover, Text, Tooltip } from "inkwind"
import { Section } from "../blocks/Section.tsx"

export type OverlaysPageProps = {
	readonly dialogOpen: boolean
	readonly popoverOpen: boolean
	readonly tooltipOpen: boolean
}

export function OverlaysPage({ dialogOpen, popoverOpen, tooltipOpen }: OverlaysPageProps) {
	return (
		<Section
			description="Overlays resolve through the shared geometry and placement runtime."
			title="Overlays">
			<Box
				style={{
					border: {
						color: "focus",
						style: "single"
					},
					paddingX: "1",
					width: 16
				}}>
				<Text>Anchor Box</Text>
			</Box>
			<Popover
				anchor={
					<Box
						style={{
							border: {
								color: "focus",
								style: "single"
							},
							paddingX: "1",
							width: 16
						}}>
						<Text>Anchor Box</Text>
					</Box>
				}
				open={popoverOpen}
				title="Popover">
				<Text>Anchored with runtime placement.</Text>
			</Popover>
			<Tooltip
				anchor={
					<Box
						style={{
							border: {
								color: "border",
								style: "single"
							},
							paddingX: "1",
							width: 16
						}}>
						<Text>Tooltip Anchor</Text>
					</Box>
				}
				content="Keyboard focus can drive tooltip visibility."
				open={tooltipOpen}
			/>
			<Dialog
				description="Dialogs now share the same runtime overlay store as anchored surfaces."
				open={dialogOpen}
				title="Plan 00 Dialog">
				<Text>Press `d` in the showcase app to toggle this overlay.</Text>
			</Dialog>
		</Section>
	)
}
