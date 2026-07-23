// src/game/useGame.ts
import { useContext } from 'react'
import { GameContext } from './GameProvider'

export function useGame() {
  const context = useContext(GameContext)
  if (!context) {
    throw new Error('useGame must be used within a GameProvider')
  }
  return context
}
