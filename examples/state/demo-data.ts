import type { CommandItem, Rect, TabItem, TableColumn, TableRow } from "inkwind"

export const commandItems = [
	{
		detail: "Open the workspace build artifacts.",
		id: "build",
		keywords: [
			"compile",
			"package"
		],
		label: "Build package"
	},
	{
		detail: "Run the full fixture-driven unit suite.",
		id: "test",
		keywords: [
			"unit",
			"verify"
		],
		label: "Run tests"
	},
	{
		detail: "Launch the showcase in watch mode.",
		id: "watch",
		keywords: [
			"examples",
			"live"
		],
		label: "Start showcase watch"
	}
] satisfies readonly CommandItem[]

export const overviewTabs = [
	{
		content:
			"Typed style fields, recipes, and runtime selectors replace the old class-string surface.",
		id: "architecture",
		label: "Architecture"
	},
	{
		content:
			"Local package build scripts now own JS and declaration output without the old root build shim.",
		id: "build",
		label: "Build"
	},
	{
		content:
			"Popover, tooltip, dialog, tabs, command, and table all sit on the same runtime services.",
		id: "runtime",
		label: "Runtime"
	}
] satisfies readonly TabItem[]

export const statsColumns = [
	{
		id: "name",
		label: "Metric",
		width: 20
	},
	{
		id: "value",
		label: "Value",
		width: 12
	},
	{
		id: "note",
		label: "Note",
		width: 32
	}
] satisfies readonly TableColumn[]

export const statsRows = [
	{
		cells: [
			"Primitives",
			"7",
			"Box, Flex, Stack, Text, Spacer, Separator, Center"
		],
		id: "primitives"
	},
	{
		cells: [
			"Widgets",
			"11",
			"Button, Badge, Alert, Input, Checkbox, Switch, Tabs, Dialog, Popover, Tooltip, Command, Table"
		],
		id: "widgets"
	},
	{
		cells: [
			"Runtime",
			"4",
			"Theme, geometry, collections, overlay placement"
		],
		id: "runtime"
	}
] satisfies readonly TableRow[]

export const overlayAnchorRect = {
	height: 3,
	width: 16,
	x: 6,
	y: 76
} satisfies Rect
