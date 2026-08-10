// src/settings/boardThemes.ts
export type BoardThemeId = 'classic' | 'ocean' | 'forest' | 'midnight'

export interface BoardTheme {
  id: BoardThemeId
  label: string
  light: string
  dark: string
  /** Tint used for the last move and selected square; must read on both square colours. */
  highlight: string
}

export const BOARD_THEMES: BoardTheme[] = [
  { id: 'classic', label: 'Classic', light: '#ebd2b0', dark: '#a97b53', highlight: 'rgba(255, 208, 0, 0.42)' },
  { id: 'ocean', label: 'Ocean', light: '#d6e6f2', dark: '#5b87ad', highlight: 'rgba(255, 208, 0, 0.40)' },
  { id: 'forest', label: 'Forest', light: '#e3e9d2', dark: '#6f8b58', highlight: 'rgba(255, 208, 0, 0.40)' },
  { id: 'midnight', label: 'Midnight', light: '#8f95a8', dark: '#4a5066', highlight: 'rgba(120, 200, 255, 0.45)' },
]

export function getBoardTheme(id: BoardThemeId): BoardTheme {
  return BOARD_THEMES.find((theme) => theme.id === id) ?? BOARD_THEMES[0]
}
