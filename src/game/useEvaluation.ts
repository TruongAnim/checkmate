import { useEffect, useState } from 'react'
import { useStockfish } from '../engine/useStockfish'
import type { EngineEvaluation } from '../engine/stockfishClient'

export function useEvaluation(fen: string, enabled: boolean): EngineEvaluation | null {
  const client = useStockfish()
  const [evaluation, setEvaluation] = useState<EngineEvaluation | null>(null)

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    client.evaluate(fen).then((result) => {
      if (!cancelled) setEvaluation(result)
    }).catch(() => {
      // Leave evaluation as null (neutral bar) if the engine is unavailable.
    })
    return () => {
      cancelled = true
    }
  }, [client, fen, enabled])

  return evaluation
}
