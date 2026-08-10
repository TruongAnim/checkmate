// src/game/gameReducer.ts
import { Chess } from 'chess.js'
import type { SavedGame } from '../storage/savedGame'
import type { GameAction, GameState } from './types'

function deriveStatusAndWinner(chess: Chess): Pick<GameState, 'status' | 'winner'> {
  if (chess.isCheckmate()) {
    return { status: 'checkmate', winner: chess.turn() === 'w' ? 'b' : 'w' }
  }
  if (chess.isStalemate()) {
    return { status: 'stalemate', winner: null }
  }
  if (chess.isDraw()) {
    return { status: 'draw', winner: null }
  }
  return { status: 'in_progress', winner: null }
}

function snapshot(chess: Chess, base: GameState): GameState {
  const { status, winner } = deriveStatusAndWinner(chess)
  return {
    ...base,
    chess,
    fen: chess.fen(),
    history: chess.history({ verbose: true }),
    turn: chess.turn(),
    isCheck: chess.isCheck(),
    status,
    winner,
  }
}

function rebuildChess(history: GameState['history']): Chess {
  const chess = new Chess()
  for (const move of history) {
    chess.move({ from: move.from, to: move.to, promotion: move.promotion })
  }
  return chess
}

function emptyState(): GameState {
  const chess = new Chess()
  return {
    chess,
    fen: chess.fen(),
    history: [],
    status: 'not_started',
    winner: null,
    gameId: 0,
    playerColor: 'w',
    difficulty: 'medium',
    timeControl: { initialSeconds: 600, incrementSeconds: 0 },
    turn: 'w',
    isCheck: false,
  }
}

/** Statuses that end a game without being derivable from the position alone. */
const EXTERNAL_END_STATUSES = new Set<GameState['status']>(['resigned', 'timeout'])

export function createInitialState(saved?: SavedGame | null): GameState {
  const base = emptyState()
  if (!saved) return base

  try {
    const chess = new Chess()
    for (const move of saved.moves) {
      chess.move({ from: move.from, to: move.to, promotion: move.promotion })
    }
    const restored = snapshot(chess, {
      ...base,
      gameId: saved.gameId,
      playerColor: saved.playerColor,
      difficulty: saved.difficulty,
      timeControl: saved.timeControl,
    })
    // Resignations and flag falls leave no trace in the position, so they come from the save.
    if (EXTERNAL_END_STATUSES.has(saved.status)) {
      return { ...restored, status: saved.status, winner: saved.winner }
    }
    return restored
  } catch {
    // A save that no longer replays (corrupt, or from an incompatible rules version) is dropped.
    return base
  }
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'NEW_GAME': {
      return snapshot(new Chess(), {
        ...state,
        gameId: state.gameId + 1,
        playerColor: action.playerColor,
        difficulty: action.difficulty,
        timeControl: action.timeControl,
      })
    }
    case 'APPLY_MOVE': {
      if (state.status !== 'in_progress') return state
      const chess = rebuildChess(state.history)
      try {
        chess.move({ from: action.from, to: action.to, promotion: action.promotion ?? 'q' })
      } catch {
        return state
      }
      return snapshot(chess, state)
    }
    case 'UNDO': {
      let trimmed = state.history
      while (trimmed.length > 0 && trimmed[trimmed.length - 1].color !== state.playerColor) {
        trimmed = trimmed.slice(0, -1)
      }
      if (trimmed.length > 0) {
        trimmed = trimmed.slice(0, -1)
      }
      // Undo doubles as a take-back after a loss, so a finished game reopens here.
      return snapshot(rebuildChess(trimmed), state)
    }
    case 'RESIGN': {
      const winner: GameState['winner'] = state.playerColor === 'w' ? 'b' : 'w'
      return { ...state, status: 'resigned', winner }
    }
    case 'TIMEOUT': {
      if (state.status !== 'in_progress') return state
      const winner: GameState['winner'] = action.color === 'w' ? 'b' : 'w'
      return { ...state, status: 'timeout', winner }
    }
    default:
      return state
  }
}
