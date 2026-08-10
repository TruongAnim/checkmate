import { describe, expect, it } from 'vitest'
import { parseSavedGame, toSavedGame, type SavedGame } from './savedGame'
import { createInitialState, gameReducer } from '../game/gameReducer'

function playedGame() {
  let state = gameReducer(createInitialState(), {
    type: 'NEW_GAME',
    playerColor: 'w',
    difficulty: 'hard',
    timeControl: { initialSeconds: 300, incrementSeconds: 2 },
  })
  state = gameReducer(state, { type: 'APPLY_MOVE', from: 'e2', to: 'e4' })
  state = gameReducer(state, { type: 'APPLY_MOVE', from: 'e7', to: 'e5' })
  return state
}

describe('saved games', () => {
  it('round-trips a game through storage', () => {
    const state = playedGame()
    const saved = toSavedGame(state, { whiteMs: 111_000, blackMs: 222_000 })
    const parsed = parseSavedGame(JSON.parse(JSON.stringify(saved)))

    expect(parsed).not.toBeNull()
    const restored = createInitialState(parsed)
    expect(restored.fen).toBe(state.fen)
    expect(restored.history.map((move) => move.san)).toEqual(['e4', 'e5'])
    expect(restored.playerColor).toBe('w')
    expect(restored.difficulty).toBe('hard')
    expect(restored.timeControl).toEqual({ initialSeconds: 300, incrementSeconds: 2 })
    expect(restored.status).toBe('in_progress')
    expect(parsed?.clock).toEqual({ whiteMs: 111_000, blackMs: 222_000 })
  })

  it('keeps a resignation, which the position alone cannot show', () => {
    const state = gameReducer(playedGame(), { type: 'RESIGN' })
    const restored = createInitialState(parseSavedGame(toSavedGame(state, null)))
    expect(restored.status).toBe('resigned')
    expect(restored.winner).toBe('b')
  })

  it('rejects malformed or hand-edited storage instead of throwing', () => {
    expect(parseSavedGame(null)).toBeNull()
    expect(parseSavedGame('nope')).toBeNull()
    expect(parseSavedGame({ moves: 'e4' })).toBeNull()
    expect(parseSavedGame({ ...validSave(), playerColor: 'green' })).toBeNull()
    expect(parseSavedGame({ ...validSave(), difficulty: 'impossible' })).toBeNull()
    expect(parseSavedGame({ ...validSave(), status: 'exploded' })).toBeNull()
    expect(parseSavedGame({ ...validSave(), clock: { whiteMs: 'lots', blackMs: 1 } })).toBeNull()
    expect(parseSavedGame({ ...validSave(), timeControl: {} })).toBeNull()
  })

  it('falls back to a fresh game when the moves no longer replay', () => {
    const corrupt: SavedGame = { ...validSave(), moves: [{ from: 'e2', to: 'e9' }] }
    const restored = createInitialState(corrupt)
    expect(restored.status).toBe('not_started')
    expect(restored.history).toHaveLength(0)
  })

  it('accepts an untimed save, which has no clock', () => {
    const parsed = parseSavedGame({ ...validSave(), timeControl: { initialSeconds: null, incrementSeconds: 0 } })
    expect(parsed?.timeControl.initialSeconds).toBeNull()
  })
})

function validSave(): SavedGame {
  return {
    moves: [{ from: 'e2', to: 'e4' }],
    playerColor: 'w',
    difficulty: 'medium',
    timeControl: { initialSeconds: 600, incrementSeconds: 0 },
    status: 'in_progress',
    winner: null,
    gameId: 1,
    clock: null,
  }
}
