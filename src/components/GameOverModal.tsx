// src/components/GameOverModal.tsx
import { useGame } from '../game/useGame'
import { describeGameEnd, isGameOver } from '../game/status'

interface GameOverModalProps {
  onNewGame: () => void
  /** Closes the modal so the finished game can be browsed with the review controls. */
  onReview: () => void
}

export function GameOverModal({ onNewGame, onReview }: GameOverModalProps) {
  const { state, dispatch } = useGame()
  if (!isGameOver(state.status)) return null

  const headline =
    state.winner === null ? 'Draw' : state.winner === state.playerColor ? 'You win!' : 'You lose'
  const accent =
    state.winner === null ? 'text-neutral-200' : state.winner === state.playerColor ? 'text-emerald-400' : 'text-red-400'

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/70 p-4">
      <div className="w-80 rounded-2xl bg-neutral-900 p-6 text-center text-neutral-100 shadow-2xl ring-1 ring-white/10">
        <h2 className={`text-2xl font-bold ${accent}`}>{headline}</h2>
        <p className="mt-1 text-sm text-neutral-400">{describeGameEnd(state)}</p>

        <button
          type="button"
          className="mt-5 w-full rounded-lg bg-emerald-600 px-3 py-2 font-semibold transition hover:bg-emerald-500"
          onClick={() =>
            dispatch({
              type: 'NEW_GAME',
              playerColor: state.playerColor,
              difficulty: state.difficulty,
              timeControl: state.timeControl,
            })
          }
        >
          Rematch
        </button>
        <div className="mt-2 flex gap-2">
          <button
            type="button"
            className="flex-1 rounded-lg bg-neutral-800 px-3 py-2 text-sm transition hover:bg-neutral-700"
            onClick={onNewGame}
          >
            New game
          </button>
          <button
            type="button"
            className="flex-1 rounded-lg bg-neutral-800 px-3 py-2 text-sm transition hover:bg-neutral-700"
            onClick={onReview}
          >
            Review
          </button>
        </div>
        {state.history.length > 0 && (
          <button
            type="button"
            className="mt-2 w-full rounded-lg px-3 py-2 text-sm text-neutral-400 transition hover:text-neutral-100"
            onClick={() => dispatch({ type: 'UNDO' })}
          >
            Take back last move
          </button>
        )}
      </div>
    </div>
  )
}
