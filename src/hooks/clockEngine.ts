// src/hooks/clockEngine.ts
import type { PieceColor, TimeControl } from '../game/types'

export interface ClockState {
  whiteMs: number
  blackMs: number
  activeColor: PieceColor | null
  incrementMs: number
}

export function createClockState(initialSeconds: number, incrementSeconds: number, startingColor: PieceColor): ClockState {
  const initialMs = initialSeconds * 1000
  return {
    whiteMs: initialMs,
    blackMs: initialMs,
    activeColor: startingColor,
    incrementMs: incrementSeconds * 1000,
  }
}

export function tickClock(state: ClockState, deltaMs: number): ClockState {
  if (!state.activeColor) return state
  const key = state.activeColor === 'w' ? 'whiteMs' : 'blackMs'
  return { ...state, [key]: Math.max(0, state[key] - deltaMs) }
}

export function switchActiveColor(state: ClockState, movedColor: PieceColor): ClockState {
  const key = movedColor === 'w' ? 'whiteMs' : 'blackMs'
  const nextColor: PieceColor = movedColor === 'w' ? 'b' : 'w'
  return { ...state, [key]: state[key] + state.incrementMs, activeColor: nextColor }
}

export function getTimedOutColor(state: ClockState): PieceColor | null {
  if (state.whiteMs <= 0) return 'w'
  if (state.blackMs <= 0) return 'b'
  return null
}

/** The side that made the move ending at `plyCount` half-moves (games always start with white). */
export function moverAtPly(plyCount: number): PieceColor {
  return plyCount % 2 === 1 ? 'w' : 'b'
}

/**
 * The clock a game starts (or resumes) with: `null` when untimed, otherwise a full clock whose
 * remaining time comes from `restoredClock` if the game is being resumed from storage.
 */
export function createGameClock(
  timeControl: TimeControl,
  plyCount: number,
  restoredClock?: { whiteMs: number; blackMs: number } | null,
): ClockState | null {
  if (timeControl.initialSeconds === null) return null
  const fresh = createClockState(timeControl.initialSeconds, timeControl.incrementSeconds, moverAtPly(plyCount + 1))
  if (!restoredClock) return fresh
  return { ...fresh, whiteMs: restoredClock.whiteMs, blackMs: restoredClock.blackMs }
}
