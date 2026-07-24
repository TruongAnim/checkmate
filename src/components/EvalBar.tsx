import { useEvaluation } from '../game/useEvaluation'
import { useGame } from '../game/useGame'
import type { EngineEvaluation } from '../engine/stockfishClient'
import type { PieceColor } from '../game/types'

function evaluationToWhitePercent(evaluation: EngineEvaluation | null, turn: PieceColor): number {
  if (!evaluation) return 50
  if (evaluation.type === 'mate') {
    const sideToMoveIsMated = evaluation.value < 0
    const whiteIsMated = turn === 'w' ? sideToMoveIsMated : !sideToMoveIsMated
    return whiteIsMated ? 2 : 98
  }
  const centipawns = turn === 'w' ? evaluation.value : -evaluation.value
  const clamped = Math.max(-1000, Math.min(1000, centipawns))
  return 50 + clamped / 20
}

export function EvalBar() {
  const { state } = useGame()
  const evaluation = useEvaluation(state.fen, state.status === 'in_progress')
  const whitePercent = evaluationToWhitePercent(evaluation, state.turn)

  return (
    <div className="flex h-full w-6 flex-col-reverse overflow-hidden rounded bg-neutral-800" aria-label="Evaluation bar">
      <div className="w-full bg-neutral-100 transition-all duration-500" style={{ height: `${whitePercent}%` }} />
    </div>
  )
}
