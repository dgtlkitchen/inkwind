import { render } from "ink"
import { App } from "./app/App.tsx"

type ExampleRenderOptions = NonNullable<Parameters<typeof render>[1]> & {
	alternateScreen: true
	kittyKeyboard: {
		flags: readonly [
			"disambiguateEscapeCodes",
			"reportEventTypes"
		]
		mode: "enabled"
	}
}

const renderOptions: ExampleRenderOptions = {
	alternateScreen: true,
	concurrent: true,
	incrementalRendering: true,
	kittyKeyboard: {
		flags: [
			"disambiguateEscapeCodes",
			"reportEventTypes"
		],
		mode: "enabled"
	},
	maxFps: 30
}

render(<App />, renderOptions)
