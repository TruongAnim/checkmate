// src/game/status.ts
import type { GameState, GameStatus } from './types'

const TERMINAL_STATUSES: GameStatus[] = ['checkmate', 'stalemate', 'draw', 'timeout', 'resigned']

export function isGameOver(status: GameStatus): boolean {
  return TERMINAL_STATUSES.includes(status)
}

/** Human-readable reason a game ended, including which kind of draw it was. */
export function describeGameEnd(state: GameState): string {
  switch (state.status) {
    case 'checkmate':
      return 'Checkmate'
    case 'stalemate':
      return 'Stalemate — no legal moves left'
    case 'timeout':
      return 'Out of time'
    case 'resigned':
      return 'You resigned'
    case 'draw':
      if (state.chess.isInsufficientMaterial()) return 'Draw — insufficient material'
      if (state.chess.isThreefoldRepetition()) return 'Draw — threefold repetition'
      if (state.chess.isDrawByFiftyMoves()) return 'Draw — fifty-move rule'
      return 'Draw'
    default:
      return ''
  }
}
