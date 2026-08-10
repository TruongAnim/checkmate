// src/game/GameProvider.tsx
import { createContext, useMemo, useReducer, type Dispatch, type ReactNode } from 'react'
import { createInitialState, gameReducer } from './gameReducer'
import type { SavedGame } from '../storage/savedGame'
import type { GameAction, GameState } from './types'

export interface GameContextValue {
  state: GameState
  dispatch: Dispatch<GameAction>
}

export const GameContext = createContext<GameContextValue | null>(null)

export function GameProvider({ saved, children }: { saved?: SavedGame | null; children: ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, saved ?? null, createInitialState)
  const value = useMemo(() => ({ state, dispatch }), [state])
  return <GameContext.Provider value={value}>{children}</GameContext.Provider>
}
