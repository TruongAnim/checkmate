import { describe, expect, it } from 'vitest'
import { buildPgn } from './pgn'
import { createInitialState, gameReducer } from './gameReducer'
import type { GameState } from './types'

function gameWithMoves(moves: { from: string; to: string }[], playerColor: 'w' | 'b' = 'w'): GameState {
  let state = gameReducer(createInitialState(), {
    type: 'NEW_GAME',
    playerColor,
    difficulty: 'medium',
    timeControl: { initialSeconds: 600, incrementSeconds: 0 },
  })
  for (const move of moves) {
    state = gameReducer(state, { type: 'APPLY_MOVE', ...move })
  }
  return state
}

describe('buildPgn', () => {
  it('names the player and the engine on the right sides', () => {
    const pgn = buildPgn(gameWithMoves([{ from: 'e2', to: 'e4' }], 'b'), 'Checkmate')
    expect(pgn).toContain('[White "Stockfish (medium)"]')
    expect(pgn).toContain('[Black "Player"]')
  })

  it('includes the moves in SAN', () => {
    const pgn = buildPgn(
      gameWithMoves([
        { from: 'e2', to: 'e4' },
        { from: 'e7', to: 'e5' },
        { from: 'g1', to: 'f3' },
      ]),
      'Checkmate',
    )
    expect(pgn).toContain('1. e4 e5 2. Nf3')
  })

  it('marks an unfinished game with * and a decided one with its score', () => {
    expect(buildPgn(gameWithMoves([{ from: 'e2', to: 'e4' }]), 'Checkmate')).toContain('[Result "*"]')

    const foolsMate = gameWithMoves([
      { from: 'f2', to: 'f3' },
      { from: 'e7', to: 'e5' },
      { from: 'g2', to: 'g4' },
      { from: 'd8', to: 'h4' },
    ])
    expect(foolsMate.status).toBe('checkmate')
    expect(buildPgn(foolsMate, 'Checkmate')).toContain('[Result "0-1"]')
  })
})
