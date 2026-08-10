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

  it('ignores a timeout that arrives after the game already ended', () => {
    const finished = gameReducer(startNewGame({ playerColor: 'w' }), { type: 'RESIGN' })
    const next = gameReducer(finished, { type: 'TIMEOUT', color: 'b' })
    expect(next).toBe(finished)
  })

  it('promotes to the requested piece rather than always a queen', () => {
    let state = startNewGame()
    const moves = [
      { from: 'a2', to: 'a4' },
      { from: 'b7', to: 'b5' },
      { from: 'a4', to: 'b5' },
      { from: 'a7', to: 'a6' },
      { from: 'b5', to: 'a6' },
      { from: 'c8', to: 'b7' },
      { from: 'a6', to: 'b7' },
      { from: 'g8', to: 'f6' },
    ]
    for (const move of moves) {
      state = gameReducer(state, { type: 'APPLY_MOVE', ...move })
    }
    const promoted = gameReducer(state, { type: 'APPLY_MOVE', from: 'b7', to: 'a8', promotion: 'n' })
    expect(promoted.history[promoted.history.length - 1].san).toBe('bxa8=N')
  })

  it('reopens a finished game when the losing move is taken back', () => {
    let state = startNewGame()
    for (const move of [
      { from: 'f2', to: 'f3' },
      { from: 'e7', to: 'e5' },
      { from: 'g2', to: 'g4' },
      { from: 'd8', to: 'h4' },
    ]) {
      state = gameReducer(state, { type: 'APPLY_MOVE', ...move })
    }
    expect(state.status).toBe('checkmate')

    const takenBack = gameReducer(state, { type: 'UNDO' })
    expect(takenBack.status).toBe('in_progress')
    expect(takenBack.winner).toBeNull()
    expect(takenBack.history).toHaveLength(2)
  })
})
