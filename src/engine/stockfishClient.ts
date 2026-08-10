import { ANALYSIS_OPTIONS, getEngineSettings, type Difficulty, type UciOption } from './difficulty'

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
  getHint(fen: string): Promise<EngineMove>
  onError(handler: (error: Error) => void): void
  terminate(): void
}

const READY_TIMEOUT_MS = 10_000
const EVALUATE_MOVE_TIME_MS = 300
const HINT_MOVE_TIME_MS = 500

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
  /** Options the engine is currently configured with, so we only re-send them when they change. */
  let appliedOptions: UciOption[] | null = null
  let readyPromise: Promise<void> | null = null
  let queue: Promise<unknown> = Promise.resolve()
  const errorHandlers: Array<(error: Error) => void> = []

  worker.onerror = (event) => {
    reportError(new Error(event.message || 'Stockfish worker failed to load'))
  }

  function reportError(error: Error) {
    for (const handler of errorHandlers) handler(error)
  }

  function send(command: string) {
    worker.postMessage(command)
  }

  /** Resolves with the first message matching `predicate`, always detaching its listener. */
  function waitFor(predicate: (line: string) => boolean, timeoutMs?: number): Promise<string> {
    return new Promise((resolve, reject) => {
      let timer: ReturnType<typeof setTimeout> | undefined
      const handler = (event: MessageEvent<string>) => {
        if (!predicate(event.data)) return
        cleanup()
        resolve(event.data)
      }
      function cleanup() {
        if (timer !== undefined) clearTimeout(timer)
        worker.removeEventListener('message', handler)
      }
      worker.addEventListener('message', handler)
      if (timeoutMs !== undefined) {
        timer = setTimeout(() => {
          cleanup()
          reject(new Error('Stockfish did not respond in time'))
        }, timeoutMs)
      }
    })
  }

  function ensureReady(): Promise<void> {
    if (!readyPromise) {
      readyPromise = waitFor((line) => line === 'uciok', READY_TIMEOUT_MS)
        .then(() => undefined)
        .catch((error: Error) => {
          reportError(error)
          throw error
        })
      send('uci')
    }
    return readyPromise
  }

  function applyOptions(options: UciOption[]) {
    if (appliedOptions === options) return
    for (const option of options) {
      send(`setoption name ${option.name} value ${option.value}`)
    }
    appliedOptions = options
  }

  /** Runs one search and returns every line the engine emitted before `bestmove`. */
  async function search(fen: string, moveTimeMs: number): Promise<{ bestMoveLine: string; infoLines: string[] }> {
    const infoLines: string[] = []
    const collect = (event: MessageEvent<string>) => {
      infoLines.push(event.data)
    }
    worker.addEventListener('message', collect)
    try {
      send(`position fen ${fen}`)
      const done = waitFor((line) => line.startsWith('bestmove'))
      send(`go movetime ${moveTimeMs}`)
      return { bestMoveLine: await done, infoLines }
    } finally {
      worker.removeEventListener('message', collect)
    }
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
        applyOptions(getEngineSettings(difficulty).options)
        send('ucinewgame')
      })
    },
    getBestMove(fen) {
      return enqueue(async () => {
        await ensureReady()
        const { options, moveTimeMs } = getEngineSettings(currentDifficulty)
        applyOptions(options)
        const { bestMoveLine } = await search(fen, moveTimeMs)
        const move = parseBestMove(bestMoveLine)
        if (!move) throw new Error('Stockfish returned no legal move')
        return move
      })
    },
    evaluate(fen) {
      return enqueue(async () => {
        await ensureReady()
        // The eval bar must not inherit the opponent's handicap, or "Easy" would report the
        // position through a deliberately weakened search.
        applyOptions(ANALYSIS_OPTIONS)
        const { infoLines } = await search(fen, EVALUATE_MOVE_TIME_MS)
        let evaluation: EngineEvaluation | null = null
        for (const line of infoLines) {
          const parsed = parseEvaluation(line)
          if (parsed) evaluation = parsed
        }
        return evaluation ?? { type: 'cp', value: 0 }
      })
    },
    getHint(fen) {
      return enqueue(async () => {
        await ensureReady()
        applyOptions(ANALYSIS_OPTIONS)
        const { bestMoveLine } = await search(fen, HINT_MOVE_TIME_MS)
        const move = parseBestMove(bestMoveLine)
        if (!move) throw new Error('Stockfish returned no legal move')
        return move
      })
    },
    onError(handler) {
      errorHandlers.push(handler)
    },
    terminate() {
      worker.terminate()
    },
  }
}

export function createUnavailableClient(): StockfishClient {
  const unavailable = () => Promise.reject(new Error('Stockfish engine is unavailable'))
  return {
    setDifficulty: () => Promise.resolve(),
    getBestMove: unavailable,
    evaluate: unavailable,
    getHint: unavailable,
    onError: () => {},
    terminate: () => {},
  }
}
