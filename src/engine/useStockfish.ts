import { useContext } from 'react'
import { EngineContext } from './EngineProvider'

export function useStockfish() {
  const client = useContext(EngineContext)
  if (!client) {
    throw new Error('useStockfish must be used within an EngineProvider')
  }
  return client
}
