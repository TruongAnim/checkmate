// src/game/gameReducer.ts
import { Chess } from 'chess.js'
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

export function createInitialState(): GameState {
  const chess = new Chess()
  return {
    chess,
    fen: chess.fen(),
    history: [],
    status: 'not_started',
    winner: null,
    playerColor: 'w',
    difficulty: 'medium',
    timeControl: { initialSeconds: 600, incrementSeconds: 0 },
    turn: 'w',
    isCheck: false,
  }
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'NEW_GAME': {
      const chess = new Chess()
      return snapshot(chess, {
        ...state,
        chess,
        playerColor: action.playerColor,
        difficulty: action.difficulty,
        timeControl: action.timeControl,
      })
    }
    case 'APPLY_MOVE': {
      if (state.status !== 'in_progress') return state
      try {
        state.chess.move({ from: action.from, to: action.to, promotion: action.promotion ?? 'q' })
      } catch {
        return state
      }
      return snapshot(state.chess, state)
    }
    case 'UNDO': {
      let verboseHistory = state.chess.history({ verbose: true })
      while (verboseHistory.length > 0 && verboseHistory[verboseHistory.length - 1].color !== state.playerColor) {
        state.chess.undo()
        verboseHistory = state.chess.history({ verbose: true })
      }
      if (verboseHistory.length > 0) {
        state.chess.undo()
      }
      return snapshot(state.chess, state)
    }
    case 'RESIGN': {
      const winner: GameState['winner'] = state.playerColor === 'w' ? 'b' : 'w'
      return { ...state, status: 'resigned', winner }
    }
    case 'TIMEOUT': {
      const winner: GameState['winner'] = action.color === 'w' ? 'b' : 'w'
      return { ...state, status: 'timeout', winner }
    }
    default:
      return state
  }
}
