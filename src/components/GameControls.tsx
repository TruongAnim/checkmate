import { useState } from 'react'
import { useGame } from '../game/useGame'
import { useStockfish } from '../engine/useStockfish'

interface GameControlsProps {
  onHint: (move: { from: string; to: string }) => void
}

export function GameControls({ onHint }: GameControlsProps) {
  const { state, dispatch } = useGame()
  const client = useStockfish()
  const [isThinkingHint, setIsThinkingHint] = useState(false)

  const canAct = state.status === 'in_progress'
  const isPlayersTurn = state.turn === state.playerColor

  async function handleHint() {
    if (!canAct || !isPlayersTurn || isThinkingHint) return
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
        className="rounded bg-neutral-700 px-3 py-2 text-sm text-white disabled:opacity-40"
        disabled={!canAct || state.history.length === 0}
        onClick={() => dispatch({ type: 'UNDO' })}
      >
        Undo
      </button>
      <button
        type="button"
        className="rounded bg-blue-600 px-3 py-2 text-sm text-white disabled:opacity-40"
        disabled={!canAct || !isPlayersTurn || isThinkingHint}
        onClick={() => void handleHint()}
      >
        {isThinkingHint ? 'Thinking…' : 'Hint'}
      </button>
      <button
        type="button"
        className="rounded bg-red-700 px-3 py-2 text-sm text-white disabled:opacity-40"
        disabled={!canAct}
        onClick={() => dispatch({ type: 'RESIGN' })}
      >
        Resign
      </button>
    </div>
  )
}
