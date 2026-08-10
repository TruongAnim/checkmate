// src/game/pgn.ts
import { Chess } from 'chess.js'
import type { GameState } from './types'

const RESULTS: Partial<Record<GameState['status'], (winner: GameState['winner']) => string>> = {
  checkmate: (winner) => (winner === 'w' ? '1-0' : '0-1'),
  timeout: (winner) => (winner === 'w' ? '1-0' : '0-1'),
  resigned: (winner) => (winner === 'w' ? '1-0' : '0-1'),
  stalemate: () => '1/2-1/2',
  draw: () => '1/2-1/2',
}

/** PGN of the game so far, tagged so it can be pasted straight into an analysis board. */
export function buildPgn(state: GameState, appName: string): string {
  const chess = new Chess()
  for (const move of state.history) {
    chess.move({ from: move.from, to: move.to, promotion: move.promotion })
  }

  const engineName = `Stockfish (${state.difficulty})`
  chess.setHeader('Event', `${appName} — vs computer`)
  chess.setHeader('Site', appName)
  chess.setHeader('Date', new Date().toISOString().slice(0, 10).replace(/-/g, '.'))
  chess.setHeader('White', state.playerColor === 'w' ? 'Player' : engineName)
  chess.setHeader('Black', state.playerColor === 'b' ? 'Player' : engineName)
  chess.setHeader('Result', RESULTS[state.status]?.(state.winner) ?? '*')

  return chess.pgn()
}
