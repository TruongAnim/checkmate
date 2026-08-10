// src/game/useAiTurn.ts
import { useEffect, useRef, useState, type Dispatch } from 'react'
import { useStockfish } from '../engine/useStockfish'
import type { GameAction, GameState } from './types'

/** Drives the engine's replies and reports whether it is currently searching. */
export function useAiTurn(state: GameState, dispatch: Dispatch<GameAction>): { isThinking: boolean } {
  const client = useStockfish()
  const lastAppliedDifficulty = useRef<string | null>(null)
  const [isThinking, setIsThinking] = useState(false)

  useEffect(() => {
    if (state.status !== 'in_progress') return
    if (lastAppliedDifficulty.current === state.difficulty) return
    lastAppliedDifficulty.current = state.difficulty
    void client.setDifficulty(state.difficulty)
  }, [client, state.difficulty, state.status])

  useEffect(() => {
    if (state.status !== 'in_progress') return
    if (state.turn === state.playerColor) return

    let cancelled = false
    setIsThinking(true)
    client
      .getBestMove(state.fen)
      .then((move) => {
        if (cancelled) return
        dispatch({ type: 'APPLY_MOVE', from: move.from, to: move.to, promotion: move.promotion })
      })
      .catch(() => {
        // Engine unavailable or request failed — leave the position as-is.
      })
      .finally(() => {
        if (!cancelled) setIsThinking(false)
      })
    return () => {
      cancelled = true
      setIsThinking(false)
    }
  }, [client, state.fen, state.turn, state.playerColor, state.status, dispatch])

  return { isThinking }
}
