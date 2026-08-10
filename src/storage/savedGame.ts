// src/storage/savedGame.ts
import type { Difficulty } from '../engine/difficulty'
import type { GameState, GameStatus, PieceColor, TimeControl } from '../game/types'

const STORAGE_KEY = 'checkmate:game:v1'

export interface SavedMove {
  from: string
  to: string
  promotion?: string
}

export interface SavedGame {
  moves: SavedMove[]
  playerColor: PieceColor
  difficulty: Difficulty
  timeControl: TimeControl
  status: GameStatus
  winner: PieceColor | null
  gameId: number
  /** Remaining time when the game was saved; `null` for untimed games. */
  clock: { whiteMs: number; blackMs: number } | null
}

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard']
const STATUSES: GameStatus[] = ['not_started', 'in_progress', 'checkmate', 'stalemate', 'draw', 'timeout', 'resigned']

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

/**
 * Storage is user-editable and survives deploys, so a saved game is only trusted after every
 * field has been checked — a malformed entry must not be able to crash the app on boot.
 */
export function parseSavedGame(value: unknown): SavedGame | null {
  if (!isRecord(value)) return null

  const { moves, playerColor, difficulty, timeControl, status, winner, gameId, clock } = value

  if (!Array.isArray(moves)) return null
  const parsedMoves: SavedMove[] = []
  for (const move of moves) {
    if (!isRecord(move) || typeof move.from !== 'string' || typeof move.to !== 'string') return null
    if (move.promotion !== undefined && typeof move.promotion !== 'string') return null
    parsedMoves.push({ from: move.from, to: move.to, promotion: move.promotion as string | undefined })
  }

  if (playerColor !== 'w' && playerColor !== 'b') return null
  if (typeof difficulty !== 'string' || !DIFFICULTIES.includes(difficulty as Difficulty)) return null
  if (typeof status !== 'string' || !STATUSES.includes(status as GameStatus)) return null
  if (winner !== null && winner !== 'w' && winner !== 'b') return null
  if (typeof gameId !== 'number' || !Number.isFinite(gameId)) return null

  if (!isRecord(timeControl)) return null
  const { initialSeconds, incrementSeconds } = timeControl
  if (initialSeconds !== null && (typeof initialSeconds !== 'number' || !Number.isFinite(initialSeconds))) return null
  if (typeof incrementSeconds !== 'number' || !Number.isFinite(incrementSeconds)) return null

  let parsedClock: SavedGame['clock'] = null
  if (clock !== null && clock !== undefined) {
    if (!isRecord(clock) || typeof clock.whiteMs !== 'number' || typeof clock.blackMs !== 'number') return null
    if (!Number.isFinite(clock.whiteMs) || !Number.isFinite(clock.blackMs)) return null
    parsedClock = { whiteMs: clock.whiteMs, blackMs: clock.blackMs }
  }

  return {
    moves: parsedMoves,
    playerColor,
    difficulty: difficulty as Difficulty,
    timeControl: { initialSeconds, incrementSeconds } as TimeControl,
    status: status as GameStatus,
    winner,
    gameId,
    clock: parsedClock,
  }
}

export function toSavedGame(state: GameState, clock: { whiteMs: number; blackMs: number } | null): SavedGame {
  return {
    moves: state.history.map((move) => ({ from: move.from, to: move.to, promotion: move.promotion })),
    playerColor: state.playerColor,
    difficulty: state.difficulty,
    timeControl: state.timeControl,
    status: state.status,
    winner: state.winner,
    gameId: state.gameId,
    clock,
  }
}

export function loadSavedGame(): SavedGame | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return parseSavedGame(JSON.parse(raw))
  } catch {
    return null
  }
}

export function writeSavedGame(game: SavedGame): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(game))
  } catch {
    // Private-browsing modes and full quotas make writes throw; losing the resume point is
    // not worth interrupting the game for.
  }
}

export function clearSavedGame(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Same rationale as writeSavedGame.
  }
}
