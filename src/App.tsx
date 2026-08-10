// src/App.tsx
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Chess } from 'chess.js'
import { EngineProvider } from './engine/EngineProvider'
import { GameProvider } from './game/GameProvider'
import { SettingsProvider } from './settings/SettingsProvider'
import { useSettings } from './settings/useSettings'
import { useGame } from './game/useGame'
import { useAiTurn } from './game/useAiTurn'
import { useMoveSounds } from './game/useMoveSounds'
import { useGamePersistence } from './game/useGamePersistence'
import { useClock } from './hooks/useClock'
import { Board } from './components/Board'
import { Clock } from './components/Clock'
import { EvalBar } from './components/EvalBar'
import { MoveHistory } from './components/MoveHistory'
import { CapturedPieces } from './components/CapturedPieces'
import { GameControls } from './components/GameControls'
import { ReviewBar } from './components/ReviewBar'
import { SettingsPanel } from './components/SettingsPanel'
import { NewGameModal } from './components/NewGameModal'
import { GameOverModal } from './components/GameOverModal'
import { isGameOver } from './game/status'
import { loadSavedGame, type SavedGame } from './storage/savedGame'
import { APP_NAME } from './appInfo'
import type { PieceColor } from './game/types'

const HINT_VISIBLE_MS = 3000

interface ReplayedPosition {
  fen: string
  lastMove: { from: string; to: string } | null
}

function GameScreen({ saved }: { saved: SavedGame | null }) {
  const { state, dispatch } = useGame()
  const { settings } = useSettings()
  const { isThinking } = useAiTurn(state, dispatch)
  useMoveSounds(state, settings.sound)

  const [isNewGameOpen, setIsNewGameOpen] = useState(state.status === 'not_started')
  const [hintMove, setHintMove] = useState<{ from: string; to: string } | null>(null)
  const [isFlipped, setIsFlipped] = useState(false)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  // A restored game that was already over should open on the board, not on a stale result modal.
  const [isResultDismissed, setIsResultDismissed] = useState(() => isGameOver(state.status))
  /** `null` means "following the live game"; a number pins the board to that half-move. */
  const [reviewPly, setReviewPly] = useState<number | null>(null)

  const handleTimeout = useCallback(
    (color: PieceColor) => {
      dispatch({ type: 'TIMEOUT', color })
    },
    [dispatch],
  )

  const clock = useClock({
    timeControl: state.timeControl,
    gameId: state.gameId,
    plyCount: state.history.length,
    isRunning: state.status === 'in_progress',
    onTimeout: handleTimeout,
    restoredClock: saved?.clock ?? null,
  })

  useGamePersistence(state, clock)

  // A new game clears every per-game view preference.
  useEffect(() => {
    setReviewPly(null)
    setHintMove(null)
    setIsFlipped(false)
    setIsResultDismissed(false)
  }, [state.gameId])

  useEffect(() => {
    if (!isGameOver(state.status)) setIsResultDismissed(false)
  }, [state.status])

  useEffect(() => {
    if (!hintMove) return
    const timer = setTimeout(() => setHintMove(null), HINT_VISIBLE_MS)
    return () => clearTimeout(timer)
  }, [hintMove])

  const totalPlies = state.history.length
  const viewPly = reviewPly ?? totalPlies
  const isReviewing = reviewPly !== null && reviewPly !== totalPlies

  const selectPly = useCallback(
    (ply: number) => {
      const clamped = Math.max(0, Math.min(ply, totalPlies))
      setReviewPly(clamped === totalPlies ? null : clamped)
    },
    [totalPlies],
  )

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (target && ['INPUT', 'TEXTAREA'].includes(target.tagName)) return
      if (event.key === 'ArrowLeft') selectPly(viewPly - 1)
      else if (event.key === 'ArrowRight') selectPly(viewPly + 1)
      else if (event.key === 'Home') selectPly(0)
      else if (event.key === 'End') selectPly(totalPlies)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectPly, viewPly, totalPlies])

  // Replaying is only needed while reviewing; the live position is already on the state.
  const displayed = useMemo<ReplayedPosition>(() => {
    const lastMove = (ply: number) => {
      const move = state.history[ply - 1]
      return move ? { from: move.from, to: move.to } : null
    }
    if (reviewPly === null || reviewPly === totalPlies) {
      return { fen: state.fen, lastMove: lastMove(totalPlies) }
    }
    const chess = new Chess()
    for (const move of state.history.slice(0, reviewPly)) {
      chess.move({ from: move.from, to: move.to, promotion: move.promotion })
    }
    return { fen: chess.fen(), lastMove: lastMove(reviewPly) }
  }, [reviewPly, totalPlies, state.fen, state.history])

  const playerIsWhite = state.playerColor === 'w'
  const orientation: 'white' | 'black' = playerIsWhite === !isFlipped ? 'white' : 'black'
  const opponentColor: PieceColor = playerIsWhite ? 'b' : 'w'
  const opponentMs = clock ? (opponentColor === 'w' ? clock.whiteMs : clock.blackMs) : null
  const playerMs = clock ? (state.playerColor === 'w' ? clock.whiteMs : clock.blackMs) : null
  const isPlayersTurn = state.turn === state.playerColor

  const status = (() => {
    if (isReviewing) return { text: `Reviewing move ${Math.ceil(viewPly / 2)} of ${Math.ceil(totalPlies / 2)}`, tone: 'text-amber-400' }
    if (isGameOver(state.status)) return { text: 'Game over', tone: 'text-neutral-400' }
    if (state.status !== 'in_progress') return { text: 'Ready when you are', tone: 'text-neutral-400' }
    if (isThinking) return { text: 'Stockfish is thinking…', tone: 'text-blue-400' }
    if (state.isCheck && isPlayersTurn) return { text: 'Check!', tone: 'text-red-400' }
    return { text: 'Your move', tone: 'text-neutral-300' }
  })()

  const secondaryButton =
    'flex-1 rounded-lg bg-neutral-800 px-3 py-2 text-sm text-neutral-200 transition hover:bg-neutral-700'

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-3 py-4 sm:px-6">
        <header className="flex items-baseline justify-between gap-3">
          <h1 className="text-xl font-bold tracking-tight">
            <span className="text-neutral-500">♛</span> {APP_NAME}
          </h1>
          <p className="text-xs text-neutral-500">
            vs Stockfish · <span className="capitalize">{state.difficulty}</span>
          </p>
        </header>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="mx-auto flex w-full max-w-[min(100%,640px)] gap-2 sm:gap-3">
              {settings.showEvalBar && <EvalBar orientation={orientation} />}
              <div className="min-w-0 flex-1">
                <Board
                  position={displayed.fen}
                  lastMove={displayed.lastMove}
                  orientation={orientation}
                  interactive={!isReviewing && state.status === 'in_progress' && isPlayersTurn}
                  hintMove={isReviewing ? null : hintMove}
                />
              </div>
            </div>

            <div className="mx-auto flex w-full max-w-[min(100%,640px)] items-center justify-between gap-2 px-1">
              <p className={`flex items-center gap-2 text-sm ${status.tone}`} aria-live="polite">
                {isThinking && !isReviewing && (
                  <span className="h-2 w-2 animate-pulse rounded-full bg-blue-400" aria-hidden="true" />
                )}
                {status.text}
              </p>
              {isReviewing && (
                <button
                  type="button"
                  className="rounded bg-amber-500/20 px-2 py-1 text-xs font-medium text-amber-300 transition hover:bg-amber-500/30"
                  onClick={() => setReviewPly(null)}
                >
                  Back to game
                </button>
              )}
            </div>
          </div>

          <aside className="flex w-full flex-col gap-2 lg:w-80 lg:shrink-0">
            <Clock
              label="Opponent"
              remainingMs={opponentMs}
              isActive={clock?.activeColor === opponentColor && state.status === 'in_progress'}
            />
            <CapturedPieces color={opponentColor} />

            <div className="min-h-32 lg:h-64">
              <MoveHistory viewPly={viewPly} onSelectPly={selectPly} />
            </div>
            <ReviewBar viewPly={viewPly} onSelectPly={selectPly} />

            <CapturedPieces color={state.playerColor} />
            <Clock
              label="You"
              remainingMs={playerMs}
              isActive={clock?.activeColor === state.playerColor && state.status === 'in_progress'}
            />

            <GameControls onHint={setHintMove} isReviewing={isReviewing} />

            <div className="flex gap-2">
              <button type="button" className={secondaryButton} onClick={() => setIsNewGameOpen(true)}>
                New Game
              </button>
              <button
                type="button"
                className={secondaryButton}
                aria-pressed={isFlipped}
                onClick={() => setIsFlipped((flipped) => !flipped)}
              >
                Flip
              </button>
              <button
                type="button"
                className={secondaryButton}
                aria-expanded={isSettingsOpen}
                onClick={() => setIsSettingsOpen((open) => !open)}
              >
                Settings
              </button>
            </div>
            {isSettingsOpen && <SettingsPanel />}
          </aside>
        </div>
      </div>

      <NewGameModal open={isNewGameOpen} onClose={() => setIsNewGameOpen(false)} />
      {!isNewGameOpen && !isResultDismissed && (
        <GameOverModal onNewGame={() => setIsNewGameOpen(true)} onReview={() => setIsResultDismissed(true)} />
      )}
    </div>
  )
}

function App() {
  const [saved] = useState<SavedGame | null>(loadSavedGame)

  return (
    <SettingsProvider>
      <EngineProvider>
        <GameProvider saved={saved}>
          <GameScreen saved={saved} />
        </GameProvider>
      </EngineProvider>
    </SettingsProvider>
  )
}

export default App
