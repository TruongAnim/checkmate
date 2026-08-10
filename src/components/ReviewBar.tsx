// src/components/ReviewBar.tsx
import { useEffect, useState } from 'react'
import { useGame } from '../game/useGame'
import { buildPgn } from '../game/pgn'
import { APP_NAME } from '../appInfo'

interface ReviewBarProps {
  viewPly: number
  onSelectPly: (ply: number) => void
}

const NAV_BUTTON = 'flex-1 rounded bg-neutral-800 py-1.5 text-sm text-neutral-200 transition hover:bg-neutral-700 disabled:opacity-30 disabled:hover:bg-neutral-800'

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

export function ReviewBar({ viewPly, onSelectPly }: ReviewBarProps) {
  const { state } = useGame()
  const totalPlies = state.history.length
  const [copied, setCopied] = useState<'pgn' | 'fen' | null>(null)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(null), 1500)
    return () => clearTimeout(timer)
  }, [copied])

  async function handleCopy(kind: 'pgn' | 'fen') {
    const text = kind === 'pgn' ? buildPgn(state, APP_NAME) : state.fen
    if (await copyText(text)) setCopied(kind)
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-1">
        <button type="button" className={NAV_BUTTON} disabled={viewPly === 0} onClick={() => onSelectPly(0)} aria-label="First move" title="First move">
          ⏮
        </button>
        <button
          type="button"
          className={NAV_BUTTON}
          disabled={viewPly === 0}
          onClick={() => onSelectPly(viewPly - 1)}
          aria-label="Previous move"
          title="Previous move (←)"
        >
          ◀
        </button>
        <button
          type="button"
          className={NAV_BUTTON}
          disabled={viewPly >= totalPlies}
          onClick={() => onSelectPly(viewPly + 1)}
          aria-label="Next move"
          title="Next move (→)"
        >
          ▶
        </button>
        <button
          type="button"
          className={NAV_BUTTON}
          disabled={viewPly >= totalPlies}
          onClick={() => onSelectPly(totalPlies)}
          aria-label="Latest move"
          title="Latest move"
        >
          ⏭
        </button>
      </div>
      <div className="flex gap-1">
        <button
          type="button"
          className={NAV_BUTTON}
          disabled={totalPlies === 0}
          onClick={() => void handleCopy('pgn')}
        >
          {copied === 'pgn' ? 'Copied!' : 'Copy PGN'}
        </button>
        <button type="button" className={NAV_BUTTON} onClick={() => void handleCopy('fen')}>
          {copied === 'fen' ? 'Copied!' : 'Copy FEN'}
        </button>
      </div>
    </div>
  )
}
