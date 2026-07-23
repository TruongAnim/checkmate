import { getEngineSettings, type Difficulty } from './difficulty'

export interface EngineMove {
  from: string
  to: string
  promotion?: string
}

export type EngineEvaluation = { type: 'cp'; value: number } | { type: 'mate'; value: number }

export interface StockfishClient {
  setDifficulty(difficulty: Difficulty): Promise<void>
  getBestMove(fen: string): Promise<EngineMove>
  evaluate(fen: string): Promise<EngineEvaluation>
  terminate(): void
}

function parseBestMove(line: string): EngineMove | null {
  const match = /^bestmove\s+(\S+)/.exec(line)
  if (!match || match[1] === '(none)') return null
  const uciMove = match[1]
  return {
    from: uciMove.slice(0, 2),
    to: uciMove.slice(2, 4),
    promotion: uciMove.length > 4 ? uciMove.slice(4, 5) : undefined,
  }
}

function parseEvaluation(line: string): EngineEvaluation | null {
  const mateMatch = /score mate (-?\d+)/.exec(line)
  if (mateMatch) return { type: 'mate', value: Number(mateMatch[1]) }
  const cpMatch = /score cp (-?\d+)/.exec(line)
  if (cpMatch) return { type: 'cp', value: Number(cpMatch[1]) }
  return null
}

export function createStockfishClient(): StockfishClient {
  const worker = new Worker(`${import.meta.env.BASE_URL}stockfish/stockfish.js`)
  let currentDifficulty: Difficulty = 'medium'
  let readyPromise: Promise<void> | null = null
  let queue: Promise<unknown> = Promise.resolve()

  function send(command: string) {
    worker.postMessage(command)
  }

  function waitFor(predicate: (line: string) => boolean): Promise<string> {
    return new Promise((resolve) => {
      const handler = (event: MessageEvent<string>) => {
        if (predicate(event.data)) {
          worker.removeEventListener('message', handler)
          resolve(event.data)
        }
      }
      worker.addEventListener('message', handler)
    })
  }

  function ensureReady(): Promise<void> {
    if (!readyPromise) {
      readyPromise = waitFor((line) => line === 'uciok').then(() => undefined)
      send('uci')
    }
    return readyPromise
  }

  function enqueue<T>(task: () => Promise<T>): Promise<T> {
    const result = queue.then(task, task)
    queue = result.catch(() => undefined)
    return result
  }

  return {
    setDifficulty(difficulty) {
      return enqueue(async () => {
        await ensureReady()
        currentDifficulty = difficulty
        for (const option of getEngineSettings(difficulty).options) {
          send(`setoption name ${option.name} value ${option.value}`)
        }
        send('ucinewgame')
      })
    },
    getBestMove(fen) {
      return enqueue(async () => {
        await ensureReady()
        const { moveTimeMs } = getEngineSettings(currentDifficulty)
        send(`position fen ${fen}`)
        const resultPromise = waitFor((line) => line.startsWith('bestmove'))
        send(`go movetime ${moveTimeMs}`)
        const line = await resultPromise
        const move = parseBestMove(line)
        if (!move) throw new Error('Stockfish returned no legal move')
        return move
      })
    },
    evaluate(fen) {
      return enqueue(async () => {
        await ensureReady()
        send(`position fen ${fen}`)
        let lastEvaluation: EngineEvaluation | null = null
        const handler = (event: MessageEvent<string>) => {
          const evaluation = parseEvaluation(event.data)
          if (evaluation) lastEvaluation = evaluation
        }
        worker.addEventListener('message', handler)
        const donePromise = waitFor((line) => line.startsWith('bestmove'))
        send('go movetime 300')
        await donePromise
        worker.removeEventListener('message', handler)
        return lastEvaluation ?? { type: 'cp', value: 0 }
      })
    },
    terminate() {
      worker.terminate()
    },
  }
}
