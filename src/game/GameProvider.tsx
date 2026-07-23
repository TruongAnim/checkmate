// src/game/GameProvider.tsx
import { createContext, useReducer, type Dispatch, type ReactNode } from 'react'
import { createInitialState, gameReducer } from './gameReducer'
import type { GameAction, GameState } from './types'

export interface GameContextValue {
  state: GameState
  dispatch: Dispatch<GameAction>
}

export const GameContext = createContext<GameContextValue | null>(null)

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState)
  return <GameContext.Provider value={{ state, dispatch }}>{children}</GameContext.Provider>
}
