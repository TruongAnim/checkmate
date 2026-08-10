// src/components/PromotionDialog.tsx
import { useEffect } from 'react'
import { PIECE_GLYPHS } from './pieceGlyphs'
import type { PieceColor } from '../game/types'

export type PromotionPiece = 'q' | 'r' | 'b' | 'n'

const CHOICES: { piece: PromotionPiece; label: string }[] = [
  { piece: 'q', label: 'Queen' },
  { piece: 'r', label: 'Rook' },
  { piece: 'b', label: 'Bishop' },
  { piece: 'n', label: 'Knight' },
]

interface PromotionDialogProps {
  color: PieceColor
  onSelect: (piece: PromotionPiece) => void
  onCancel: () => void
}

export function PromotionDialog({ color, onSelect, onCancel }: PromotionDialogProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onCancel])

  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-black/55">
      <div className="rounded-xl bg-neutral-900 p-3 shadow-xl ring-1 ring-white/10">
        <p className="mb-2 text-center text-xs uppercase tracking-wide text-neutral-400">Promote to</p>
        <div className="flex gap-2">
          {CHOICES.map(({ piece, label }) => (
            <button
              key={piece}
              type="button"
              autoFocus={piece === 'q'}
              aria-label={label}
              title={label}
              className="flex h-14 w-14 items-center justify-center rounded-lg bg-neutral-800 text-4xl leading-none text-neutral-100 transition hover:bg-blue-600 focus:bg-blue-600 focus:outline-none"
              onClick={() => onSelect(piece)}
            >
              {PIECE_GLYPHS[color][piece]}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
