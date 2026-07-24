// src/App.tsx
import { useCallback, useState } from 'react'
import { EngineProvider } from './engine/EngineProvider'
import { GameProvider } from './game/GameProvider'
import { useGame } from './game/useGame'
import { useAiTurn } from './game/useAiTurn'
import { useMoveSounds } from './game/useMoveSounds'
import { useClock } from './hooks/useClock'
import { Board } from './components/Board'
import { Clock } from './components/Clock'
import { EvalBar } from './components/EvalBar'
import { MoveHistory } from './components/MoveHistory'
import { MaterialAdvantage } from './components/MaterialAdvantage'
import { GameControls } from './components/GameControls'
import { NewGameModal } from './components/NewGameModal'
import { GameOverModal } from './components/GameOverModal'
import type { PieceColor } from './game/types'

function GameScreen() {
  const { state, dispatch } = useGame()
  useAiTurn(state, dispatch)
  useMoveSounds(state)

  const [isNewGameOpen, setIsNewGameOpen] = useState(state.status === 'not_started')
  const [hintSquares, setHintSquares] = useState<{ from: string; to: string } | null>(null)

  const handleTimeout = useCallback(
    (color: PieceColor) => {
      dispatch({ type: 'TIMEOUT', color })
    },
    [dispatch],
  )

  const clock = useClock(state.timeControl, state.gameId, state.turn, state.status === 'in_progress', handleTimeout)

  const handleHint = useCallback((move: { from: string; to: string }) => {
    setHintSquares(move)
    setTimeout(() => setHintSquares(null), 2000)
  }, [])

  const opponentColor: PieceColor = state.playerColor === 'w' ? 'b' : 'w'
  const opponentMs = clock ? (opponentColor === 'w' ? clock.whiteMs : clock.blackMs) : null
  const playerMs = clock ? (state.playerColor === 'w' ? clock.whiteMs : clock.blackMs) : null

  return (
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col gap-6 p-4 text-neutral-100 md:flex-row md:items-center">
      <div className="flex flex-1 items-stretch justify-center gap-3">
        <EvalBar />
        <Board hintSquares={hintSquares} />
      </div>

      <div className="flex w-full flex-col gap-4 md:w-72">
        <Clock label="Opponent" remainingMs={opponentMs} isActive={clock?.activeColor === opponentColor} />
        <MaterialAdvantage color={opponentColor} />

        <MoveHistory />

        <MaterialAdvantage color={state.playerColor} />
        <Clock label="You" remainingMs={playerMs} isActive={clock?.activeColor === state.playerColor} />

        <GameControls onHint={handleHint} />
        <button
          type="button"
          className="rounded bg-neutral-800 px-3 py-2 text-sm"
          onClick={() => setIsNewGameOpen(true)}
        >
          New Game
        </button>
      </div>

      <NewGameModal open={isNewGameOpen} onClose={() => setIsNewGameOpen(false)} />
      {!isNewGameOpen && <GameOverModal onNewGame={() => setIsNewGameOpen(true)} />}
    </div>
  )
}

function App() {
  return (
    <EngineProvider>
      <GameProvider>
        <GameScreen />
      </GameProvider>
    </EngineProvider>
  )
}

export default App
