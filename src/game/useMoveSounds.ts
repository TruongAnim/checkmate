// src/game/useMoveSounds.ts
import { useEffect, useRef } from 'react'
import { playCaptureSound, playCheckSound, playGameEndSound, playMoveSound } from '../sound/sfx'
import type { GameState } from './types'

export function useMoveSounds(state: GameState) {
  const previousHistoryLength = useRef(state.history.length)

  useEffect(() => {
    if (state.history.length > previousHistoryLength.current) {
      if (state.status === 'checkmate' || state.status === 'stalemate' || state.status === 'draw') {
        playGameEndSound()
      } else if (state.isCheck) {
        playCheckSound()
      } else {
        const lastMove = state.history[state.history.length - 1]
        if (lastMove?.captured) {
          playCaptureSound()
        } else {
          playMoveSound()
        }
      }
    }
    previousHistoryLength.current = state.history.length
  }, [state.history, state.status, state.isCheck])
}
