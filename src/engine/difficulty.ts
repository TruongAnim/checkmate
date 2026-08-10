export type Difficulty = 'easy' | 'medium' | 'hard'

export interface UciOption {
  name: string
  value: string
}

export interface EngineSettings {
  options: UciOption[]
  moveTimeMs: number
  /** Human-facing strength estimate, shown in the new-game dialog. */
  blurb: string
}

/**
 * Every difficulty sets the *same* option names. UCI options are sticky: the engine keeps a
 * value until something overwrites it, so a set that omits an option would silently inherit
 * the previous difficulty's value (playing "medium" after "easy" used to keep Skill Level 2).
 *
 * This build reports `UCI_Elo type spin default 1320 min 1320 max 3190`, so an Elo below 1320
 * is clamped and cannot express a beginner opponent. Easy therefore turns the Elo limiter off
 * and uses Skill Level, which the engine only honours while UCI_LimitStrength is false.
 */
const SETTINGS: Record<Difficulty, EngineSettings> = {
  easy: {
    options: [
      { name: 'UCI_LimitStrength', value: 'false' },
      { name: 'UCI_Elo', value: '1320' },
      { name: 'Skill Level', value: '1' },
    ],
    moveTimeMs: 300,
    blurb: 'Blunders often — good for beginners',
  },
  medium: {
    options: [
      { name: 'UCI_LimitStrength', value: 'true' },
      { name: 'UCI_Elo', value: '1600' },
      { name: 'Skill Level', value: '20' },
    ],
    moveTimeMs: 800,
    blurb: '~1600 Elo, plays solidly',
  },
  hard: {
    options: [
      { name: 'UCI_LimitStrength', value: 'false' },
      { name: 'UCI_Elo', value: '3190' },
      { name: 'Skill Level', value: '20' },
    ],
    moveTimeMs: 1500,
    blurb: 'Full strength, no mercy',
  },
}

/** Full-strength settings used for the eval bar and hints, regardless of the opponent's level. */
export const ANALYSIS_OPTIONS: UciOption[] = SETTINGS.hard.options

export function getEngineSettings(difficulty: Difficulty): EngineSettings {
  return SETTINGS[difficulty]
}
