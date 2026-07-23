import { useEffect } from 'react'
import { EngineProvider } from './engine/EngineProvider'
import { useStockfish } from './engine/useStockfish'

function Probe() {
  const client = useStockfish()
  useEffect(() => {
    client.setDifficulty('medium').then(() =>
      client.getBestMove('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1').then((move) => {
        console.log('Stockfish suggests:', move)
      }),
    )
  }, [client])
  return <p>Check the browser console for a Stockfish move.</p>
}

function App() {
  return (
    <EngineProvider>
      <Probe />
    </EngineProvider>
  )
}

export default App
