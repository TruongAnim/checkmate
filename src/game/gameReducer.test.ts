// src/game/gameReducer.test.ts
import { describe, expect, it } from 'vitest'
import { createInitialState, gameReducer } from './gameReducer'
import type { Difficulty } from '../engine/difficulty'
import type { GameState, PieceColor } from './types'

function startNewGame(overrides: Partial<{ playerColor: PieceColor; difficulty: Difficulty }> = {}): GameState {
  const state = createInitialState()
  return gameReducer(state, {
    type: 'NEW_GAME',
    playerColor: overrides.playerColor ?? 'w',
    difficulty: overrides.difficulty ?? 'medium',
    timeControl: { initialSeconds: 600, incrementSeconds: 0 },
  })
}

describe('gameReducer', () => {
  it('starts a new game in progress with the chosen settings', () => {
    const state = startNewGame({ playerColor: 'b', difficulty: 'hard' })
    expect(state.status).toBe('in_progress')
    expect(state.playerColor).toBe('b')
    expect(state.difficulty).toBe('hard')
    expect(state.turn).toBe('w')
    expect(state.history).toHaveLength(0)
  })

  it('applies a legal move and updates fen, history, and turn', () => {
    let state = startNewGame()
    state = gameReducer(state, { type: 'APPLY_MOVE', from: 'e2', to: 'e4' })
    expect(state.turn).toBe('b')
    expect(state.history).toHaveLength(1)
    expect(state.history[0].san).toBe('e4')
  })

  it('ignores an illegal move and leaves state unchanged', () => {
    const state = startNewGame()
    const next = gameReducer(state, { type: 'APPLY_MOVE', from: 'e2', to: 'e5' })
    expect(next.fen).toBe(state.fen)
    expect(next.history).toHaveLength(0)
  })

  it('detects checkmate and assigns the winner', () => {
    let state = startNewGame()
    const moves = [
      { from: 'f2', to: 'f3' },
      { from: 'e7', to: 'e5' },
      { from: 'g2', to: 'g4' },
      { from: 'd8', to: 'h4' },
    ]
    for (const move of moves) {
      state = gameReducer(state, { type: 'APPLY_MOVE', ...move })
    }
    expect(state.status).toBe('checkmate')
    expect(state.winner).toBe('b')
  })

  it('undoes both the human move and the AI reply', () => {
    let state = startNewGame()
    const startingFen = state.fen
    state = gameReducer(state, { type: 'APPLY_MOVE', from: 'e2', to: 'e4' })
    state = gameReducer(state, { type: 'APPLY_MOVE', from: 'e7', to: 'e5' })
    state = gameReducer(state, { type: 'UNDO' })
    expect(state.fen).toBe(startingFen)
    expect(state.history).toHaveLength(0)
  })

  it('undoes just the human move when the AI has not replied yet', () => {
    let state = startNewGame()
    const startingFen = state.fen
    state = gameReducer(state, { type: 'APPLY_MOVE', from: 'e2', to: 'e4' })
    state = gameReducer(state, { type: 'UNDO' })
    expect(state.fen).toBe(startingFen)
  })

  it('resigns in favor of the opponent', () => {
    const state = startNewGame({ playerColor: 'w' })
    const next = gameReducer(state, { type: 'RESIGN' })
    expect(next.status).toBe('resigned')
    expect(next.winner).toBe('b')
  })

  it('ends the game on timeout in favor of the opponent', () => {
    const state = startNewGame({ playerColor: 'w' })
    const next = gameReducer(state, { type: 'TIMEOUT', color: 'w' })
    expect(next.status).toBe('timeout')
    expect(next.winner).toBe('b')
  })
})
