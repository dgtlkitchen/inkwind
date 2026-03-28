import { relative, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const PACKAGE_ROOT = fileURLToPath(new URL("../", import.meta.url))
const ENTRYPOINTS = [
	resolve(PACKAGE_ROOT, "src/index.ts"),
	resolve(PACKAGE_ROOT, "src/animation.ts")
]
const OUTDIR = resolve(PACKAGE_ROOT, "dist/esm")
const EXTERNAL_PACKAGES = [
	"ink",
	"react"
]

function writeLine(stream: typeof process.stdout, line: string) {
	stream.write(`${line}\n`)
}

function reportLogs(
	logs: readonly {
		readonly level: string
		toString: () => string
	}[]
) {
	for (const log of logs) {
		const line = log.toString()
		if (log.level === "error") {
			writeLine(process.stderr, line)
			continue
		}

		writeLine(process.stdout, line)
	}
}

const result = await Bun.build({
	entrypoints: ENTRYPOINTS,
	external: EXTERNAL_PACKAGES,
	format: "esm",
	outdir: OUTDIR,
	packages: "external",
	sourcemap: "external",
	target: "node",
	throw: false
})

reportLogs(result.logs)

if (!result.success) {
	throw new Error("inkwind package build failed")
}

for (const output of result.outputs) {
	if (output.kind !== "entry-point") {
		continue
	}

	writeLine(process.stdout, `Built ${relative(PACKAGE_ROOT, output.path)}`)
}
