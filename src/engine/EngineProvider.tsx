import { createContext, useEffect, useState, type ReactNode } from 'react'
import { createStockfishClient, type StockfishClient } from './stockfishClient'

export const EngineContext = createContext<StockfishClient | null>(null)

export function EngineProvider({ children }: { children: ReactNode }) {
  const [client, setClient] = useState<StockfishClient | null>(null)

  useEffect(() => {
    const newClient = createStockfishClient()
    setClient(newClient)
    return () => {
      newClient.terminate()
    }
  }, [])

  if (!client) return null

  return <EngineContext.Provider value={client}>{children}</EngineContext.Provider>
}
