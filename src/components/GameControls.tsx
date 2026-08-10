// src/components/GameControls.tsx
import { useState } from 'react'
import { useGame } from '../game/useGame'
import { useStockfish } from '../engine/useStockfish'

interface GameControlsProps {
  onHint: (move: { from: string; to: string }) => void
  /** True while reviewing an earlier position — acting on the game is disabled there. */
  isReviewing: boolean
}

const BUTTON = 'flex-1 rounded px-3 py-2 text-sm text-white transition disabled:opacity-40'

export function GameControls({ onHint, isReviewing }: GameControlsProps) {
  const { state, dispatch } = useGame()
  const client = useStockfish()
  const [isThinkingHint, setIsThinkingHint] = useState(false)

  const isPlaying = state.status === 'in_progress' && !isReviewing
  const isPlayersTurn = state.turn === state.playerColor

  async function handleHint() {
    if (!isPlaying || !isPlayersTurn || isThinkingHint) return
    setIsThinkingHint(true)
    try {
      const move = await client.getHint(state.fen)
      onHint({ from: move.from, to: move.to })
    } catch {
      // Engine unavailable — silently no-op.
    } finally {
      setIsThinkingHint(false)
    }
  }

  return (
    <div className="flex gap-2">
      <button
        type="button"
        className={`${BUTTON} bg-neutral-700 hover:bg-neutral-600`}
        disabled={isReviewing || state.history.length === 0}
        title="Take back your last move"
        onClick={() => dispatch({ type: 'UNDO' })}
      >
        Undo
      </button>
      <button
        type="button"
        className={`${BUTTON} bg-blue-600 hover:bg-blue-500`}
        disabled={!isPlaying || !isPlayersTurn || isThinkingHint}
        onClick={() => void handleHint()}
      >
        {isThinkingHint ? 'Thinking…' : 'Hint'}
      </button>
      <button
        type="button"
        className={`${BUTTON} bg-red-700 hover:bg-red-600`}
        disabled={!isPlaying}
        onClick={() => dispatch({ type: 'RESIGN' })}
      >
        Resign
      </button>
    </div>
  )
}
