import { createContext, useEffect, useRef, type ReactNode } from 'react'
import { createStockfishClient, type StockfishClient } from './stockfishClient'

export const EngineContext = createContext<StockfishClient | null>(null)

export function EngineProvider({ children }: { children: ReactNode }) {
  const clientRef = useRef<StockfishClient | null>(null)
  if (!clientRef.current) {
    clientRef.current = createStockfishClient()
  }

  useEffect(() => {
    const client = clientRef.current
    return () => {
      client?.terminate()
    }
  }, [])

  return <EngineContext.Provider value={clientRef.current}>{children}</EngineContext.Provider>
}
