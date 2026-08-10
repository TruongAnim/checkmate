// src/components/MoveHistory.tsx
import { useEffect, useRef } from 'react'
import { useGame } from '../game/useGame'

interface MoveHistoryProps {
  /** Number of half-moves currently shown on the board. */
  viewPly: number
  onSelectPly: (ply: number) => void
}

export function MoveHistory({ viewPly, onSelectPly }: MoveHistoryProps) {
  const { state } = useGame()
  const activeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest' })
  }, [viewPly])

  const rows = []
  for (let index = 0; index < state.history.length; index += 2) {
    rows.push({
      moveNumber: index / 2 + 1,
      white: state.history[index],
      black: state.history[index + 1],
    })
  }

  if (rows.length === 0) {
    return (
      <div className="flex h-full min-h-24 items-center justify-center rounded-lg bg-neutral-900/70 px-3 py-6 text-sm text-neutral-500">
        No moves yet
      </div>
    )
  }

  return (
    <ol className="h-full min-h-24 overflow-y-auto rounded-lg bg-neutral-900/70 py-1 text-sm">
      {rows.map((row, rowIndex) => {
        const whitePly = rowIndex * 2 + 1
        const blackPly = whitePly + 1
        return (
          <li key={row.moveNumber} className="flex items-center gap-1 px-2 py-0.5">
            <span className="w-7 shrink-0 text-right text-xs text-neutral-500">{row.moveNumber}.</span>
            {[
              { move: row.white, ply: whitePly },
              { move: row.black, ply: blackPly },
            ].map(({ move, ply }) => (
              <button
                key={ply}
                type="button"
                ref={viewPly === ply ? activeRef : undefined}
                disabled={!move}
                onClick={() => onSelectPly(ply)}
                className={`min-w-16 rounded px-2 py-0.5 text-left font-mono tabular-nums transition disabled:cursor-default ${
                  viewPly === ply ? 'bg-blue-600 text-white' : 'text-neutral-200 hover:bg-neutral-800'
                }`}
              >
                {move?.san ?? ''}
              </button>
            ))}
          </li>
        )
      })}
    </ol>
  )
}
