import { Board } from './components/Board'
import { GameProvider } from './game/GameProvider'
import { useGame } from './game/useGame'

function BoardHarness() {
  const { state, dispatch } = useGame()
  return (
    <div style={{ padding: 16 }}>
      <button
        onClick={() =>
          dispatch({
            type: 'NEW_GAME',
            playerColor: 'w',
            difficulty: 'medium',
            timeControl: { initialSeconds: 600, incrementSeconds: 0 },
          })
        }
      >
        New Game
      </button>
      <p>status: {state.status} | turn: {state.turn} | fen: {state.fen}</p>
      <Board hintSquares={null} />
    </div>
  )
}

function App() {
  return (
    <GameProvider>
      <BoardHarness />
    </GameProvider>
  )
}

export default App
