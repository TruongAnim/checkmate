// src/hooks/useClock.ts
import { useEffect, useRef, useState } from 'react'
import { createClockState, getTimedOutColor, switchActiveColor, tickClock, type ClockState } from './clockEngine'
import type { PieceColor, TimeControl } from '../game/types'

const TICK_INTERVAL_MS = 250

export function useClock(
  timeControl: TimeControl,
  gameId: number,
  turn: PieceColor,
  isRunning: boolean,
  onTimeout: (color: PieceColor) => void,
): ClockState | null {
  const [clock, setClock] = useState<ClockState | null>(() =>
    timeControl.initialSeconds === null ? null : createClockState(timeControl.initialSeconds, timeControl.incrementSeconds, turn),
  )
  const lastTurnRef = useRef(turn)
  const lastTickRef = useRef(Date.now())

  useEffect(() => {
    setClock(
      timeControl.initialSeconds === null
        ? null
        : createClockState(timeControl.initialSeconds, timeControl.incrementSeconds, turn),
    )
    lastTurnRef.current = turn
    lastTickRef.current = Date.now()
    // Intentionally re-runs only when a new game starts (gameId changes), not when the
    // TimeControl object reference happens to change — NewGameModal reuses stable
    // module-level TimeControl objects, so relying on reference identity would fail to
    // reset the clock when the same time control is selected for two games in a row.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameId])

  useEffect(() => {
    if (clock && lastTurnRef.current !== turn) {
      const movedColor = lastTurnRef.current
      setClock((current) => (current ? switchActiveColor(current, movedColor) : current))
      lastTurnRef.current = turn
    }
  }, [turn, clock])

  useEffect(() => {
    if (!clock || !isRunning) return
    lastTickRef.current = Date.now()
    const interval = setInterval(() => {
      const now = Date.now()
      const deltaMs = now - lastTickRef.current
      lastTickRef.current = now
      setClock((current) => {
        if (!current) return current
        const next = tickClock(current, deltaMs)
        const timedOutColor = getTimedOutColor(next)
        if (timedOutColor) onTimeout(timedOutColor)
        return next
      })
    }, TICK_INTERVAL_MS)
    return () => clearInterval(interval)
  }, [clock, isRunning, onTimeout])

  return clock
}
