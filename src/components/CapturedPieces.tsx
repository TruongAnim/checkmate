// src/components/CapturedPieces.tsx
import { useGame } from '../game/useGame'
import { CAPTURE_ORDER, PIECE_GLYPHS, PIECE_VALUES } from './pieceGlyphs'
import type { GameState, PieceColor } from '../game/types'

function getCapturedPieces(history: GameState['history'], byColor: PieceColor): string[] {
  return history
    .filter((move) => move.color === byColor && move.captured)
    .map((move) => move.captured as string)
    .sort((a, b) => CAPTURE_ORDER.indexOf(a) - CAPTURE_ORDER.indexOf(b))
}

function getMaterialScore(pieces: string[]): number {
  return pieces.reduce((total, piece) => total + (PIECE_VALUES[piece] ?? 0), 0)
}

/** The tray above/below a clock: what `color` has captured, plus their material lead. */
export function CapturedPieces({ color }: { color: PieceColor }) {
  const { state } = useGame()
  const ownCaptures = getCapturedPieces(state.history, color)
  const opponentCaptures = getCapturedPieces(state.history, color === 'w' ? 'b' : 'w')
  const advantage = getMaterialScore(ownCaptures) - getMaterialScore(opponentCaptures)
  // Captured pieces belong to the other side, so they are drawn in that side's colour.
  const capturedColor: PieceColor = color === 'w' ? 'b' : 'w'

  return (
    <div className="flex min-h-6 items-center gap-1 px-1 text-sm">
      <span
        className={`leading-none tracking-[-0.15em] text-xl ${capturedColor === 'w' ? 'text-neutral-100' : 'text-neutral-500'}`}
        aria-label={`Captured by ${color === 'w' ? 'white' : 'black'}`}
      >
        {ownCaptures.map((piece) => PIECE_GLYPHS[capturedColor][piece]).join('')}
      </span>
      {advantage > 0 && <span className="font-semibold text-emerald-400">+{advantage}</span>}
    </div>
  )
}
