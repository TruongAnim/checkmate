// src/components/MaterialAdvantage.tsx
import { useGame } from '../game/useGame'
import type { GameState, PieceColor } from '../game/types'

const PIECE_VALUES: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9 }

function getCapturedPieces(history: GameState['history'], byColor: PieceColor): string[] {
  return history.filter((move) => move.color === byColor && move.captured).map((move) => move.captured as string)
}

function getMaterialScore(pieces: string[]): number {
  return pieces.reduce((total, piece) => total + (PIECE_VALUES[piece] ?? 0), 0)
}

export function MaterialAdvantage({ color }: { color: PieceColor }) {
  const { state } = useGame()
  const ownCaptures = getCapturedPieces(state.history, color)
  const opponentCaptures = getCapturedPieces(state.history, color === 'w' ? 'b' : 'w')
  const advantage = getMaterialScore(ownCaptures) - getMaterialScore(opponentCaptures)

  return (
    <div className="flex min-h-6 items-center gap-1 text-sm text-neutral-400">
      <span>{ownCaptures.join(' ')}</span>
      {advantage > 0 && <span className="font-semibold text-green-500">+{advantage}</span>}
    </div>
  )
}
