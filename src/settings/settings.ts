// src/settings/settings.ts
import { BOARD_THEMES, type BoardThemeId } from './boardThemes'

const STORAGE_KEY = 'checkmate:settings:v1'

export interface Settings {
  sound: boolean
  showEvalBar: boolean
  showLegalMoves: boolean
  boardTheme: BoardThemeId
}

export const DEFAULT_SETTINGS: Settings = {
  sound: true,
  showEvalBar: true,
  showLegalMoves: true,
  boardTheme: 'classic',
}

/** Merges stored values over the defaults, dropping anything that no longer type-checks. */
export function parseSettings(value: unknown): Settings {
  if (typeof value !== 'object' || value === null) return DEFAULT_SETTINGS
  const stored = value as Partial<Record<keyof Settings, unknown>>
  return {
    sound: typeof stored.sound === 'boolean' ? stored.sound : DEFAULT_SETTINGS.sound,
    showEvalBar: typeof stored.showEvalBar === 'boolean' ? stored.showEvalBar : DEFAULT_SETTINGS.showEvalBar,
    showLegalMoves: typeof stored.showLegalMoves === 'boolean' ? stored.showLegalMoves : DEFAULT_SETTINGS.showLegalMoves,
    boardTheme: BOARD_THEMES.some((theme) => theme.id === stored.boardTheme)
      ? (stored.boardTheme as BoardThemeId)
      : DEFAULT_SETTINGS.boardTheme,
  }
}

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_SETTINGS
    return parseSettings(JSON.parse(raw))
  } catch {
    return DEFAULT_SETTINGS
  }
}

export function writeSettings(settings: Settings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  } catch {
    // Preferences are a nice-to-have; a failed write must not break the game.
  }
}
