// src/components/pieceGlyphs.ts
import type { PieceColor } from '../game/types'

/**
 * Filled glyphs for both colours: the outline set (♔♕♖) renders as thin, low-contrast strokes
 * on a dark background, so white pieces borrow the solid shapes and are coloured with CSS.
 */
export const PIECE_GLYPHS: Record<PieceColor, Record<string, string>> = {
  w: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' },
  b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' },
}

export const PIECE_VALUES: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9 }

/** Heaviest first, so captured material reads like a chess site's tray. */
export const CAPTURE_ORDER: string[] = ['q', 'r', 'b', 'n', 'p']
