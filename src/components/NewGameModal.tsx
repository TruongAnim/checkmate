// src/components/NewGameModal.tsx
import { useEffect, useState } from 'react'
import { useGame } from '../game/useGame'
import { getEngineSettings, type Difficulty } from '../engine/difficulty'
import type { PieceColor, TimeControl } from '../game/types'

const TIME_CONTROLS: { label: string; value: TimeControl }[] = [
  { label: '3 min', value: { initialSeconds: 180, incrementSeconds: 0 } },
  { label: '5 min', value: { initialSeconds: 300, incrementSeconds: 0 } },
  { label: '10 min', value: { initialSeconds: 600, incrementSeconds: 0 } },
  { label: '15 | 10', value: { initialSeconds: 900, incrementSeconds: 10 } },
  { label: 'Untimed', value: { initialSeconds: null, incrementSeconds: 0 } },
]

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard']
const COLORS: PieceColor[] = ['w', 'b']

function findTimeControlIndex(timeControl: TimeControl): number {
  const index = TIME_CONTROLS.findIndex(
    (option) =>
      option.value.initialSeconds === timeControl.initialSeconds &&
      option.value.incrementSeconds === timeControl.incrementSeconds,
  )
  return index === -1 ? 2 : index
}

interface NewGameModalProps {
  open: boolean
  onClose: () => void
}

export function NewGameModal({ open, onClose }: NewGameModalProps) {
  const { state, dispatch } = useGame()
  const [color, setColor] = useState<PieceColor>(state.playerColor)
  const [difficulty, setDifficulty] = useState<Difficulty>(state.difficulty)
  const [timeControlIndex, setTimeControlIndex] = useState(() => findTimeControlIndex(state.timeControl))
  const canCancel = state.status !== 'not_started'

  // Reopening the dialog should show the settings of the game you are actually playing.
  useEffect(() => {
    if (!open) return
    setColor(state.playerColor)
    setDifficulty(state.difficulty)
    setTimeControlIndex(findTimeControlIndex(state.timeControl))
  }, [open, state.playerColor, state.difficulty, state.timeControl])

  useEffect(() => {
    if (!open || !canCancel) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, canCancel, onClose])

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

  const optionClass = (selected: boolean) =>
    `rounded-lg px-3 py-2 text-sm transition ${selected ? 'bg-blue-600 text-white' : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'}`

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center overflow-y-auto bg-black/70 p-4">
      <div className="my-auto w-80 rounded-2xl bg-neutral-900 p-6 text-neutral-100 shadow-2xl ring-1 ring-white/10">
        <h2 className="mb-4 text-lg font-semibold">New Game</h2>

        <fieldset className="mb-4">
          <legend className="mb-1.5 text-xs uppercase tracking-wide text-neutral-500">Play as</legend>
          <div className="flex gap-2">
            {COLORS.map((value) => (
              <button
                key={value}
                type="button"
                className={`flex flex-1 items-center justify-center gap-1.5 ${optionClass(color === value)}`}
                onClick={() => setColor(value)}
              >
                <span
                  aria-hidden="true"
                  className={`h-3.5 w-3.5 rounded-full ${
                    value === 'w' ? 'bg-neutral-100' : 'bg-neutral-950 ring-1 ring-neutral-400'
                  }`}
                />
                {value === 'w' ? 'White' : 'Black'}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="mb-4">
          <legend className="mb-1.5 text-xs uppercase tracking-wide text-neutral-500">Difficulty</legend>
          <div className="flex gap-2">
            {DIFFICULTIES.map((value) => (
              <button
                key={value}
                type="button"
                className={`flex-1 capitalize ${optionClass(difficulty === value)}`}
                onClick={() => setDifficulty(value)}
              >
                {value}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-xs text-neutral-500">{getEngineSettings(difficulty).blurb}</p>
        </fieldset>

        <fieldset className="mb-6">
          <legend className="mb-1.5 text-xs uppercase tracking-wide text-neutral-500">Time control</legend>
          <div className="grid grid-cols-3 gap-2">
            {TIME_CONTROLS.map((option, index) => (
              <button
                key={option.label}
                type="button"
                className={optionClass(timeControlIndex === index)}
                onClick={() => setTimeControlIndex(index)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </fieldset>

        <button
          type="button"
          className="w-full rounded-lg bg-emerald-600 px-3 py-2 font-semibold transition hover:bg-emerald-500"
          onClick={startGame}
        >
          Start Game
        </button>
        {canCancel && (
          <button
            type="button"
            className="mt-2 w-full rounded-lg px-3 py-2 text-sm text-neutral-400 transition hover:text-neutral-100"
            onClick={onClose}
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  )
}
