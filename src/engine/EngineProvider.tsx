import { createContext, useEffect, useState, type ReactNode } from 'react'
import { createStockfishClient, createUnavailableClient, type StockfishClient } from './stockfishClient'

export const EngineContext = createContext<StockfishClient | null>(null)

export function EngineProvider({ children }: { children: ReactNode }) {
  const [client, setClient] = useState<StockfishClient | null>(null)
  const [isUnavailable, setIsUnavailable] = useState(false)

  useEffect(() => {
    let newClient: StockfishClient
    try {
      newClient = createStockfishClient()
    } catch {
      setIsUnavailable(true)
      setClient(createUnavailableClient())
      return
    }
    newClient.onError(() => setIsUnavailable(true))
    setClient(newClient)
    return () => {
      newClient.terminate()
    }
  }, [])

  if (!client) return null

  return (
    <EngineContext.Provider value={client}>
      {isUnavailable && (
        <div role="alert" className="bg-red-900 px-4 py-2 text-center text-sm text-white">
          Chess engine failed to load — you can still view the board, but the AI opponent is unavailable.
        </div>
      )}
      {children}
    </EngineContext.Provider>
  )
}
