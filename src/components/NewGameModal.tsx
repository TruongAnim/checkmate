import { useState } from 'react'
import { useGame } from '../game/useGame'
import type { Difficulty } from '../engine/difficulty'
import type { PieceColor, TimeControl } from '../game/types'

const TIME_CONTROLS: { label: string; value: TimeControl }[] = [
  { label: '5 min', value: { initialSeconds: 300, incrementSeconds: 0 } },
  { label: '10 min', value: { initialSeconds: 600, incrementSeconds: 0 } },
  { label: '15 | 10', value: { initialSeconds: 900, incrementSeconds: 10 } },
  { label: 'Untimed', value: { initialSeconds: null, incrementSeconds: 0 } },
]

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard']
const COLORS: PieceColor[] = ['w', 'b']

interface NewGameModalProps {
  open: boolean
  onClose: () => void
}

export function NewGameModal({ open, onClose }: NewGameModalProps) {
  const { dispatch } = useGame()
  const [color, setColor] = useState<PieceColor>('w')
  const [difficulty, setDifficulty] = useState<Difficulty>('medium')
  const [timeControlIndex, setTimeControlIndex] = useState(1)

  if (!open) return null

  function startGame() {
    dispatch({
      type: 'NEW_GAME',
      playerColor: color,
      difficulty,
      timeControl: TIME_CONTROLS[timeControlIndex].value,
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/60">
      <div className="w-80 rounded-lg bg-neutral-900 p-6 text-neutral-100">
        <h2 className="mb-4 text-lg font-semibold">New Game</h2>

        <fieldset className="mb-4">
          <legend className="mb-1 text-sm text-neutral-400">Play as</legend>
          <div className="flex gap-2">
            {COLORS.map((value) => (
              <button
                key={value}
                type="button"
                className={`flex-1 rounded px-3 py-2 text-sm ${color === value ? 'bg-blue-600' : 'bg-neutral-800'}`}
                onClick={() => setColor(value)}
              >
                {value === 'w' ? 'White' : 'Black'}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="mb-4">
          <legend className="mb-1 text-sm text-neutral-400">Difficulty</legend>
          <div className="flex gap-2">
            {DIFFICULTIES.map((value) => (
              <button
                key={value}
                type="button"
                className={`flex-1 rounded px-3 py-2 text-sm capitalize ${difficulty === value ? 'bg-blue-600' : 'bg-neutral-800'}`}
                onClick={() => setDifficulty(value)}
              >
                {value}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="mb-6">
          <legend className="mb-1 text-sm text-neutral-400">Time control</legend>
          <div className="grid grid-cols-2 gap-2">
            {TIME_CONTROLS.map((option, index) => (
              <button
                key={option.label}
                type="button"
                className={`rounded px-3 py-2 text-sm ${timeControlIndex === index ? 'bg-blue-600' : 'bg-neutral-800'}`}
                onClick={() => setTimeControlIndex(index)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </fieldset>

        <button type="button" className="w-full rounded bg-green-600 px-3 py-2 font-semibold" onClick={startGame}>
          Start Game
        </button>
      </div>
    </div>
  )
}
