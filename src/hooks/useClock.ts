// src/hooks/useClock.ts
import { useEffect, useRef, useState } from 'react'
import { createGameClock, getTimedOutColor, moverAtPly, switchActiveColor, tickClock, type ClockState } from './clockEngine'
import type { PieceColor, TimeControl } from '../game/types'

const TICK_INTERVAL_MS = 250

export interface UseClockOptions {
  timeControl: TimeControl
  gameId: number
  /** Number of half-moves played. Drives both the turn switch and undo restores. */
  plyCount: number
  isRunning: boolean
  onTimeout: (color: PieceColor) => void
  /** Remaining time from a restored game, applied once when that game is first mounted. */
  restoredClock?: { whiteMs: number; blackMs: number } | null
}

export function useClock({
  timeControl,
  gameId,
  plyCount,
  isRunning,
  onTimeout,
  restoredClock,
}: UseClockOptions): ClockState | null {
  const hasClock = timeControl.initialSeconds !== null

  function createForCurrentGame(): ClockState | null {
    // Keyed by gameId rather than consumed on first use: this runs both in the state
    // initializer and in the mount effect, and a one-shot flag would let the second call
    // hand back a full clock. Any later game has a new gameId and starts fresh.
    const restore = restoredGameIdRef.current === gameId ? restoredClock : null
    return createGameClock(timeControl, plyCount, restore)
  }

  const restoredGameIdRef = useRef(restoredClock ? gameId : null)
  const [clock, setClock] = useState<ClockState | null>(createForCurrentGame)
  const lastPlyRef = useRef(plyCount)
  const lastTickRef = useRef(Date.now())
  /** Snapshot of the clock after each half-move, so Undo gives the time back. */
  const snapshotsRef = useRef<Array<ClockState | null>>([])
  const onTimeoutRef = useRef(onTimeout)
  onTimeoutRef.current = onTimeout

  useEffect(() => {
    const next = createForCurrentGame()
    setClock(next)
    const snapshots: Array<ClockState | null> = []
    snapshots[plyCount] = next
    snapshotsRef.current = snapshots
    lastPlyRef.current = plyCount
    lastTickRef.current = Date.now()
    // Intentionally re-runs only when a new game starts (gameId changes), not when the
    // TimeControl object reference happens to change — NewGameModal reuses stable
    // module-level TimeControl objects, so relying on reference identity would fail to
    // reset the clock when the same time control is selected for two games in a row.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameId])

  // Turn switches and undo restores are both driven by plyCount.
  useEffect(() => {
    if (!hasClock) return
    const previousPly = lastPlyRef.current
    if (plyCount === previousPly) return
    lastPlyRef.current = plyCount

    if (plyCount < previousPly) {
      const snapshot = snapshotsRef.current[plyCount]
      snapshotsRef.current.length = plyCount + 1
      lastTickRef.current = Date.now()
      if (snapshot) setClock(snapshot)
      return
    }

    // Charge the mover for the time since the last tick before handing the clock over,
    // otherwise up to one tick interval would be billed to the wrong side.
    const now = Date.now()
    const elapsedMs = now - lastTickRef.current
    lastTickRef.current = now
    setClock((current) => {
      if (!current) return current
      let next = current
      for (let ply = previousPly + 1; ply <= plyCount; ply += 1) {
        if (ply === previousPly + 1) next = tickClock(next, elapsedMs)
        next = switchActiveColor(next, moverAtPly(ply))
        snapshotsRef.current[ply] = next
      }
      return next
    })
  }, [plyCount, hasClock])

  useEffect(() => {
    if (!hasClock || !isRunning) return
    lastTickRef.current = Date.now()
    const interval = setInterval(() => {
      const now = Date.now()
      const deltaMs = now - lastTickRef.current
      lastTickRef.current = now
      setClock((current) => (current ? tickClock(current, deltaMs) : current))
    }, TICK_INTERVAL_MS)
    return () => clearInterval(interval)
  }, [hasClock, isRunning])

  // Flagging is a side effect, so it belongs here rather than inside a state updater —
  // React may run updaters more than once (StrictMode does in development).
  useEffect(() => {
    if (!clock || !isRunning) return
    const timedOutColor = getTimedOutColor(clock)
    if (timedOutColor) onTimeoutRef.current(timedOutColor)
  }, [clock, isRunning])

  return clock
}
