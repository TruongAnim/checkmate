// src/game/evaluation.ts
import type { EngineEvaluation } from '../engine/stockfishClient'
import type { PieceColor } from './types'

/** Engine scores are relative to the side to move; the bar and label are white-relative. */
function toWhiteCentipawns(value: number, turn: PieceColor): number {
  return turn === 'w' ? value : -value
}

/** White's share of the evaluation bar, 0–100. */
export function evaluationToWhitePercent(evaluation: EngineEvaluation | null, turn: PieceColor): number {
  if (!evaluation) return 50
  if (evaluation.type === 'mate') {
    // A negative mate score means the side to move is getting mated.
    const whiteIsMated = toWhiteCentipawns(evaluation.value, turn) < 0
    return whiteIsMated ? 2 : 98
  }
  const clamped = Math.max(-1000, Math.min(1000, toWhiteCentipawns(evaluation.value, turn)))
  return 50 + clamped / 20
}

export function formatEvaluation(evaluation: EngineEvaluation | null, turn: PieceColor): string {
  if (!evaluation) return '0.0'
  if (evaluation.type === 'mate') {
    const whiteDelivers = toWhiteCentipawns(evaluation.value, turn) > 0
    return `${whiteDelivers ? '' : '-'}M${Math.abs(evaluation.value)}`
  }
  const pawns = toWhiteCentipawns(evaluation.value, turn) / 100
  return `${pawns > 0 ? '+' : ''}${pawns.toFixed(1)}`
}
