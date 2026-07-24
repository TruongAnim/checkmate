// src/game/useAiTurn.ts
import { useEffect, useRef, type Dispatch } from 'react'
import { useStockfish } from '../engine/useStockfish'
import type { GameAction, GameState } from './types'

export function useAiTurn(state: GameState, dispatch: Dispatch<GameAction>) {
  const client = useStockfish()
  const lastAppliedDifficulty = useRef<string | null>(null)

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
    client.getBestMove(state.fen).then((move) => {
      if (!cancelled) {
        dispatch({ type: 'APPLY_MOVE', from: move.from, to: move.to, promotion: move.promotion })
      }
    }).catch(() => {
      // Engine unavailable or request failed — leave the position as-is.
    })
    return () => {
      cancelled = true
    }
  }, [client, state.fen, state.turn, state.playerColor, state.status, dispatch])
}
