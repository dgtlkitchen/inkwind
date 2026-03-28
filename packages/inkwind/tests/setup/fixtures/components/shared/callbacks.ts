export function createFailingCallback(mode: "async" | "sync", message: string) {
	if (mode === "async") {
		return () => Promise.reject(new Error(message))
	}

	return () => {
		throw new Error(message)
	}
}
