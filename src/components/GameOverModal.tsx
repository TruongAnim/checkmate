import { useGame } from '../game/useGame'
import type { GameStatus } from '../game/types'

const STATUS_LABELS: Partial<Record<GameStatus, string>> = {
  checkmate: 'Checkmate',
  stalemate: 'Stalemate',
  draw: 'Draw',
  timeout: 'Time out',
  resigned: 'Resignation',
}

const TERMINAL_STATUSES: GameStatus[] = ['checkmate', 'stalemate', 'draw', 'timeout', 'resigned']

export function GameOverModal({ onNewGame }: { onNewGame: () => void }) {
  const { state } = useGame()
  if (!TERMINAL_STATUSES.includes(state.status)) return null

  const statusLabel = STATUS_LABELS[state.status]
  const resultText =
    state.winner === null ? statusLabel : `${state.winner === state.playerColor ? 'You win' : 'You lose'} — ${statusLabel}`

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/60">
      <div className="w-72 rounded-lg bg-neutral-900 p-6 text-center text-neutral-100">
        <h2 className="mb-2 text-xl font-semibold">{resultText}</h2>
        <button type="button" className="mt-4 w-full rounded bg-green-600 px-3 py-2 font-semibold" onClick={onNewGame}>
          New Game
        </button>
      </div>
    </div>
  )
}
