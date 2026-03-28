import type { CommandItem, TableRow } from "inkwind"
import {
	Alert,
	Badge,
	Button,
	Checkbox,
	Command,
	Flex,
	Input,
	Stack,
	Switch,
	Table,
	Tabs
} from "inkwind"
import { Section } from "../blocks/Section.tsx"
import { commandItems, overviewTabs, statsColumns, statsRows } from "../state/demo-data.ts"

export type ComponentsPageProps = {
	readonly commandQuery: string
	readonly dialogOpen: boolean
	readonly onCommandChange: (query: string) => void
	readonly onCommandSelect: (item: CommandItem) => void
	readonly onPrimaryPress: () => void
	readonly onRowSelect: (row: TableRow) => void
}

export function ComponentsPage({
	commandQuery,
	dialogOpen,
	onCommandChange,
	onCommandSelect,
	onPrimaryPress,
	onRowSelect
}: ComponentsPageProps) {
	return (
		<Section
			description="Higher-level widgets consume the same package API as external users."
			title="Components">
			<Stack
				style={{
					gap: "1"
				}}>
				<Flex
					style={{
						gap: "1"
					}}>
					<Button
						onPress={onPrimaryPress}
						selected
						tone="accent">
						Toggle dialog
					</Button>
					<Badge tone={dialogOpen ? "success" : "neutral"}>
						{dialogOpen ? "Dialog Open" : "Dialog Closed"}
					</Badge>
				</Flex>
				<Alert
					intent="info"
					title="Input">
					The new Input owns text entry, suggestions, and submit behavior directly.
				</Alert>
				<Input
					onChange={onCommandChange}
					placeholder="Filter commands"
					suggestions={commandItems.map((item) => item.label)}
					value={commandQuery}
				/>
				<Flex
					style={{
						gap: "2"
					}}>
					<Checkbox defaultChecked>Keyboard-first checkbox</Checkbox>
					<Switch defaultChecked>Terminal switch</Switch>
				</Flex>
				<Tabs items={overviewTabs} />
				<Command
					items={commandItems}
					onQueryChange={onCommandChange}
					onSelect={onCommandSelect}
					query={commandQuery}
				/>
				<Table
					columns={statsColumns}
					onSelect={onRowSelect}
					rows={statsRows}
				/>
			</Stack>
		</Section>
	)
}
