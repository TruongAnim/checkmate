export type Difficulty = 'easy' | 'medium' | 'hard'

export interface UciOption {
  name: string
  value: string
}

export interface EngineSettings {
  options: UciOption[]
  moveTimeMs: number
}

const SETTINGS: Record<Difficulty, EngineSettings> = {
  easy: {
    options: [
      { name: 'UCI_LimitStrength', value: 'true' },
      { name: 'UCI_Elo', value: '800' },
      { name: 'Skill Level', value: '2' },
    ],
    moveTimeMs: 300,
  },
  medium: {
    options: [
      { name: 'UCI_LimitStrength', value: 'true' },
      { name: 'UCI_Elo', value: '1500' },
    ],
    moveTimeMs: 800,
  },
  hard: {
    options: [
      { name: 'UCI_LimitStrength', value: 'false' },
      { name: 'Skill Level', value: '20' },
    ],
    moveTimeMs: 2000,
  },
}

export function getEngineSettings(difficulty: Difficulty): EngineSettings {
  return SETTINGS[difficulty]
}
