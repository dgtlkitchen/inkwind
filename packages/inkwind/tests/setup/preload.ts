import { afterEach, beforeEach, mock } from "bun:test"

beforeEach(() => {
	mock.restore()
	mock.clearAllMocks()
})

afterEach(() => {
	mock.restore()
	mock.clearAllMocks()
})
