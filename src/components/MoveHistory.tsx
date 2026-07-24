// src/components/MoveHistory.tsx
import { useGame } from '../game/useGame'

interface MoveRow {
  moveNumber: number
  white?: string
  black?: string
}

export function MoveHistory() {
  const { state } = useGame()
  const rows: MoveRow[] = []
  state.history.forEach((move, index) => {
    if (index % 2 === 0) {
      rows.push({ moveNumber: Math.floor(index / 2) + 1, white: move.san })
    } else {
      rows[rows.length - 1].black = move.san
    }
  })

  return (
    <ol className="max-h-64 overflow-y-auto rounded bg-neutral-900 text-sm">
      {rows.map((row) => (
        <li key={row.moveNumber} className="flex gap-2 border-b border-neutral-800 px-2 py-1">
          <span className="w-6 text-neutral-500">{row.moveNumber}.</span>
          <span className="w-16">{row.white}</span>
          <span className="w-16">{row.black}</span>
        </li>
      ))}
    </ol>
  )
}
