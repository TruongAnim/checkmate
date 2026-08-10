// src/game/useGamePersistence.ts
import { useCallback, useEffect, useRef } from 'react'
import { toSavedGame, writeSavedGame } from '../storage/savedGame'
import type { ClockState } from '../hooks/clockEngine'
import type { GameState } from './types'

const CLOCK_SAVE_INTERVAL_MS = 5000

/**
 * Keeps a resumable copy of the game in localStorage. Writes happen once per game-state change
 * and again when the tab is hidden — writing on every clock tick would hit storage four times a
 * second for a value nobody reads until the next visit.
 */
export function useGamePersistence(state: GameState, clock: ClockState | null) {
  const clockRef = useRef(clock)
  clockRef.current = clock

  const save = useCallback(() => {
    if (state.status === 'not_started') return
    const current = clockRef.current
    writeSavedGame(toSavedGame(state, current ? { whiteMs: current.whiteMs, blackMs: current.blackMs } : null))
  }, [state])

  useEffect(() => {
    save()
  }, [save])

  // While the clock runs, refresh the save periodically so a reload cannot hand back all the
  // time spent thinking since the last move.
  useEffect(() => {
    if (state.status !== 'in_progress' || !clockRef.current) return
    const interval = setInterval(save, CLOCK_SAVE_INTERVAL_MS)
    return () => clearInterval(interval)
  }, [save, state.status])

  useEffect(() => {
    const handleHide = () => {
      if (document.visibilityState === 'hidden') save()
    }
    window.addEventListener('pagehide', save)
    document.addEventListener('visibilitychange', handleHide)
    return () => {
      window.removeEventListener('pagehide', save)
      document.removeEventListener('visibilitychange', handleHide)
    }
  }, [save])
}
