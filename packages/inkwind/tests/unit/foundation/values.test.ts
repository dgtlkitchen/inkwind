import { describe, expect, test } from "bun:test"
import { normalizeSegment, serializeNumber } from "../../../src/foundation/values/normalize.ts"
import { createNormalizationValueCases } from "../../setup/fixtures/foundation/values.ts"

describe("foundation/values", () => {
	test.each(createNormalizationValueCases())("$name", ({ expected, kind, value }) => {
		const result =
			kind === "segment" ? normalizeSegment(value as string) : serializeNumber(value as number)
		expect(result).toBe(expected)
	})
})
