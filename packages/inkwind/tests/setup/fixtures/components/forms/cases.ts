function createFormsCases() {
	return [
		{
			name: "Input, Checkbox, and Switch render form labels",
			placeholder: "Type a command"
		}
	]
}

function createFieldCases() {
	return [
		{
			expectedLayout: "stack" as const,
			name: "Field keeps vertical orientation on the default grouped layout",
			orientation: "vertical" as const
		},
		{
			expectedLayout: "flex" as const,
			name: "Field switches to the row layout when orientation is horizontal",
			orientation: "horizontal" as const
		}
	]
}

function createInputCallbackCases() {
	return [
		{
			code: "input_change_failed" as const,
			input: "n",
			key: {},
			kind: "input-change" as const,
			mode: "sync" as const,
			name: "Input wraps synchronously failing onChange callbacks into InputError results"
		},
		{
			code: "input_change_failed" as const,
			input: "n",
			key: {},
			kind: "input-change" as const,
			mode: "async" as const,
			name: "Input wraps asynchronously failing onChange callbacks into InputError results"
		},
		{
			code: "input_submit_failed" as const,
			input: "",
			key: {
				return: true
			},
			kind: "input-submit" as const,
			mode: "sync" as const,
			name: "Input wraps synchronously failing onSubmit callbacks into InputError results"
		},
		{
			code: "input_submit_failed" as const,
			input: "",
			key: {
				return: true
			},
			kind: "input-submit" as const,
			mode: "async" as const,
			name: "Input wraps asynchronously failing onSubmit callbacks into InputError results"
		}
	]
}

function createCheckboxCallbackCases() {
	return [
		{
			code: "checkbox_toggle_failed" as const,
			expectedOutput: "[ ] Notifications",
			input: " ",
			key: {},
			kind: "checkbox" as const,
			mode: "sync" as const,
			name: "Checkbox wraps synchronously failing onToggle callbacks into CheckboxError results"
		},
		{
			code: "checkbox_toggle_failed" as const,
			expectedOutput: "[ ] Notifications",
			input: " ",
			key: {},
			kind: "checkbox" as const,
			mode: "async" as const,
			name: "Checkbox wraps asynchronously failing onToggle callbacks into CheckboxError results"
		}
	]
}

function createSwitchCallbackCases() {
	return [
		{
			code: "switch_toggle_failed" as const,
			expectedOutput: "[ OFF ] Verbose Mode",
			input: " ",
			key: {},
			kind: "switch" as const,
			mode: "sync" as const,
			name: "Switch wraps synchronously failing onToggle callbacks into SwitchError results"
		},
		{
			code: "switch_toggle_failed" as const,
			expectedOutput: "[ OFF ] Verbose Mode",
			input: " ",
			key: {},
			kind: "switch" as const,
			mode: "async" as const,
			name: "Switch wraps asynchronously failing onToggle callbacks into SwitchError results"
		}
	]
}

function createRadioGroupCallbackCases() {
	return [
		{
			code: "radio_group_change_failed" as const,
			input: "",
			key: {
				downArrow: true
			},
			kind: "radio-group" as const,
			mode: "sync" as const,
			name: "RadioGroup wraps synchronously failing onChange callbacks into RadioGroupError results",
			steps: [
				{
					input: "",
					key: {
						downArrow: true
					}
				},
				{
					input: "",
					key: {
						return: true
					}
				}
			] as const
		},
		{
			code: "radio_group_change_failed" as const,
			input: "",
			key: {
				downArrow: true
			},
			kind: "radio-group" as const,
			mode: "async" as const,
			name: "RadioGroup wraps asynchronously failing onChange callbacks into RadioGroupError results",
			steps: [
				{
					input: "",
					key: {
						downArrow: true
					}
				},
				{
					input: "",
					key: {
						return: true
					}
				}
			] as const
		}
	]
}

function createSelectCallbackCases() {
	return [
		{
			code: "select_change_failed" as const,
			input: "",
			key: {},
			kind: "select" as const,
			mode: "sync" as const,
			name: "Select wraps synchronously failing onChange callbacks into SelectError results",
			steps: [
				{
					input: "",
					key: {
						downArrow: true
					}
				},
				{
					input: "",
					key: {
						downArrow: true
					}
				},
				{
					input: "",
					key: {
						return: true
					}
				}
			] as const
		},
		{
			code: "select_change_failed" as const,
			input: "",
			key: {},
			kind: "select" as const,
			mode: "async" as const,
			name: "Select wraps asynchronously failing onChange callbacks into SelectError results",
			steps: [
				{
					input: "",
					key: {
						downArrow: true
					}
				},
				{
					input: "",
					key: {
						downArrow: true
					}
				},
				{
					input: "",
					key: {
						return: true
					}
				}
			] as const
		}
	]
}

function createComboboxCallbackCases() {
	return [
		{
			code: "combobox_change_failed" as const,
			input: "b",
			key: {},
			kind: "combobox" as const,
			mode: "sync" as const,
			name: "Combobox wraps synchronously failing onChange callbacks into ComboboxError results",
			steps: [
				{
					input: "b",
					key: {}
				},
				{
					input: "",
					key: {
						return: true
					}
				}
			] as const
		},
		{
			code: "combobox_change_failed" as const,
			input: "b",
			key: {},
			kind: "combobox" as const,
			mode: "async" as const,
			name: "Combobox wraps asynchronously failing onChange callbacks into ComboboxError results",
			steps: [
				{
					input: "b",
					key: {}
				},
				{
					input: "",
					key: {
						return: true
					}
				}
			] as const
		}
	]
}

function createFormCallbackCases() {
	return [
		...createInputCallbackCases(),
		...createCheckboxCallbackCases(),
		...createSwitchCallbackCases(),
		...createRadioGroupCallbackCases(),
		...createSelectCallbackCases(),
		...createComboboxCallbackCases()
	]
}

function createRapidToggleCases() {
	return [
		...createCheckboxRapidToggleCases(),
		...createSwitchRapidToggleCases()
	]
}

function createCheckboxRapidToggleCases() {
	return [
		{
			controlled: true,
			expectedRequestedValues: [
				true,
				false,
				true
			],
			kind: "checkbox" as const,
			name: "Checkbox preserves queued controlled toggle intent across async callbacks",
			settleOrder: [
				1,
				0
			] as const,
			settleResults: [
				"resolve",
				"resolve"
			] as const
		},
		{
			expectedRequestedValues: [
				true,
				false,
				true
			],
			kind: "checkbox" as const,
			name: "Checkbox preserves queued toggle intent across async callbacks",
			settleOrder: [
				1,
				0
			] as const,
			settleResults: [
				"resolve",
				"resolve"
			] as const
		},
		{
			controlled: true,
			expectedRequestedValues: [
				true,
				false,
				false
			],
			kind: "checkbox" as const,
			name: "Checkbox restores the last successful controlled state when a newer async toggle fails",
			settleOrder: [
				0,
				1
			] as const,
			settleResults: [
				"resolve",
				"reject"
			] as const
		},
		{
			expectedRequestedValues: [
				true,
				false,
				false
			],
			kind: "checkbox" as const,
			name: "Checkbox restores the last successful state when a newer async toggle fails",
			settleOrder: [
				0,
				1
			] as const,
			settleResults: [
				"resolve",
				"reject"
			] as const
		}
	]
}

function createSwitchRapidToggleCases() {
	return [
		{
			controlled: true,
			expectedRequestedValues: [
				true,
				false,
				true
			],
			kind: "switch" as const,
			name: "Switch preserves queued controlled toggle intent across async callbacks",
			settleOrder: [
				1,
				0
			] as const,
			settleResults: [
				"resolve",
				"resolve"
			] as const
		},
		{
			expectedRequestedValues: [
				true,
				false,
				true
			],
			kind: "switch" as const,
			name: "Switch preserves queued toggle intent across async callbacks",
			settleOrder: [
				1,
				0
			] as const,
			settleResults: [
				"resolve",
				"resolve"
			] as const
		},
		{
			controlled: true,
			expectedRequestedValues: [
				true,
				false,
				false
			],
			kind: "switch" as const,
			name: "Switch restores the last successful controlled state when a newer async toggle fails",
			settleOrder: [
				0,
				1
			] as const,
			settleResults: [
				"resolve",
				"reject"
			] as const
		},
		{
			expectedRequestedValues: [
				true,
				false,
				false
			],
			kind: "switch" as const,
			name: "Switch restores the last successful state when a newer async toggle fails",
			settleOrder: [
				0,
				1
			] as const,
			settleResults: [
				"resolve",
				"reject"
			] as const
		}
	]
}

function createRadioGroupInteractionCases() {
	return [
		{
			controlled: false,
			expectedCalls: 1,
			kind: "radio-group" as const,
			name: "RadioGroup notifies once for uncontrolled selection commits"
		},
		{
			controlled: true,
			expectedCalls: 1,
			kind: "radio-group" as const,
			name: "RadioGroup notifies once for controlled commits and ignores the parent value sync",
			syncValueAfterCommit: "dark" as const
		}
	]
}

function createRadioGroupSyncCases() {
	return [
		{
			expectedCalls: 0,
			name: "RadioGroup ignores external controlled value sync without user input",
			nextValue: "dark" as const
		}
	]
}

function createSelectInteractionCases() {
	return [
		{
			controlled: false,
			expectedCalls: [
				"dark"
			] as const,
			expectedSelectedId: "dark" as const,
			name: "Select commits a new uncontrolled value without reverting to the default selection"
		},
		{
			controlled: true,
			expectedCalls: [
				"dark"
			] as const,
			expectedSelectedId: "dark" as const,
			name: "Select preserves a successful controlled selection after the parent syncs the new value",
			syncedValue: "dark" as const
		}
	]
}

function createSelectionRaceCases() {
	return [
		{
			expectedCalls: [
				"dark",
				"system"
			] as const,
			expectedSelectedId: "system" as const,
			kind: "select" as const,
			name: "Select ignores stale async successes and keeps the latest selection",
			settleOrder: [
				1,
				0
			] as const,
			settleResults: [
				"resolve",
				"resolve"
			] as const
		},
		{
			expectedCalls: [
				"dark",
				"system"
			] as const,
			expectedSelectedId: "dark" as const,
			kind: "select" as const,
			name: "Select restores the last successful selection when a newer async commit fails",
			settleOrder: [
				0,
				1
			] as const,
			settleResults: [
				"resolve",
				"reject"
			] as const
		},
		{
			expectedCalls: [
				"build",
				"deploy"
			] as const,
			expectedQuery: "Deploy" as const,
			expectedSelectedId: "deploy" as const,
			kind: "combobox" as const,
			name: "Combobox ignores stale async successes and keeps the latest query selection",
			settleOrder: [
				1,
				0
			] as const,
			settleResults: [
				"resolve",
				"resolve"
			] as const
		},
		{
			expectedCalls: [
				"build",
				"deploy"
			] as const,
			expectedQuery: "Build" as const,
			expectedSelectedId: "build" as const,
			kind: "combobox" as const,
			name: "Combobox restores the last successful query when a newer async commit fails",
			settleOrder: [
				0,
				1
			] as const,
			settleResults: [
				"resolve",
				"reject"
			] as const
		}
	]
}

export {
	createFieldCases,
	createFormCallbackCases,
	createFormsCases,
	createRadioGroupInteractionCases,
	createRadioGroupSyncCases,
	createRapidToggleCases,
	createSelectInteractionCases,
	createSelectionRaceCases
}
