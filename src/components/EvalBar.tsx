// src/components/EvalBar.tsx
import { useEvaluation } from '../game/useEvaluation'
import { useGame } from '../game/useGame'
import { evaluationToWhitePercent, formatEvaluation } from '../game/evaluation'

export function EvalBar({ orientation }: { orientation: 'white' | 'black' }) {
  const { state } = useGame()
  // Only ask for an evaluation while the engine is otherwise idle. Evaluating during the
  // opponent's turn puts a second search in front of its move and delays every reply.
  const isEngineIdle = state.turn === state.playerColor
  const evaluation = useEvaluation(state.fen, state.status === 'in_progress' && isEngineIdle)
  const whitePercent = evaluationToWhitePercent(evaluation, state.turn)
  const label = formatEvaluation(evaluation, state.turn)
  const whiteIsAhead = whitePercent >= 50
  const labelSitsOnWhite = whiteIsAhead ? orientation === 'white' : orientation === 'black'

  return (
    <div
      className={`relative flex w-7 shrink-0 overflow-hidden rounded bg-neutral-900 ${
        orientation === 'white' ? 'flex-col-reverse' : 'flex-col'
      }`}
      role="img"
      aria-label={`Evaluation ${label}`}
      title={`Evaluation ${label}`}
    >
      <div className="w-full bg-neutral-100 transition-[height] duration-500" style={{ height: `${whitePercent}%` }} />
      <span
        className={`pointer-events-none absolute inset-x-0 text-center font-mono text-[10px] font-semibold tabular-nums ${
          whiteIsAhead ? 'text-neutral-900' : 'text-neutral-100'
        } ${labelSitsOnWhite ? 'bottom-1' : 'top-1'}`}
      >
        {label}
      </span>
    </div>
  )
}
