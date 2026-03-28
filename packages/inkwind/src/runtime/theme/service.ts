import { ok } from "neverthrow"
import { createTheme } from "../../tokens/theme.ts"
import type { InkwindTheme } from "../../tokens/types.ts"
import type { OverlayService, RuntimeStore, ThemeService } from "../types.ts"

export function createThemeService({
	overlayService,
	themeStore
}: {
	readonly overlayService: OverlayService
	readonly themeStore: RuntimeStore<InkwindTheme>
}): ThemeService {
	return {
		setTheme: (theme) => {
			const nextTheme = createTheme(theme)
			themeStore.set(nextTheme)
			overlayService.syncOpenPlacements()
			return ok(nextTheme)
		}
	}
}
