// src/game/types.ts
import type { Chess, Move } from 'chess.js'
import type { Difficulty } from '../engine/difficulty'

export type PieceColor = 'w' | 'b'

export type GameStatus = 'not_started' | 'in_progress' | 'checkmate' | 'stalemate' | 'draw' | 'timeout' | 'resigned'

export interface TimeControl {
  /** Initial time per side, in seconds. `null` means untimed. */
  initialSeconds: number | null
  /** Increment added per move, in seconds. */
  incrementSeconds: number
}

export interface GameState {
  chess: Chess
  fen: string
  history: Move[]
  status: GameStatus
  winner: PieceColor | null
  gameId: number
  playerColor: PieceColor
  difficulty: Difficulty
  timeControl: TimeControl
  turn: PieceColor
  isCheck: boolean
}

export type GameAction =
  | { type: 'NEW_GAME'; playerColor: PieceColor; difficulty: Difficulty; timeControl: TimeControl }
  | { type: 'APPLY_MOVE'; from: string; to: string; promotion?: string }
  | { type: 'UNDO' }
  | { type: 'RESIGN' }
  | { type: 'TIMEOUT'; color: PieceColor }
