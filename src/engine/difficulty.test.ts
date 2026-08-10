import { describe, expect, it } from 'vitest'
import { ANALYSIS_OPTIONS, getEngineSettings, type Difficulty } from './difficulty'

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard']

describe('getEngineSettings', () => {
  it('returns weak, fast settings for easy', () => {
    const settings = getEngineSettings('easy')
    expect(settings.moveTimeMs).toBe(300)
    // The Elo limiter cannot go below 1320 in this build, so easy must use Skill Level,
    // which requires UCI_LimitStrength to be off.
    expect(settings.options).toContainEqual({ name: 'UCI_LimitStrength', value: 'false' })
    expect(settings.options).toContainEqual({ name: 'Skill Level', value: '1' })
  })

  it('returns mid-strength settings for medium', () => {
    const settings = getEngineSettings('medium')
    expect(settings.moveTimeMs).toBe(800)
    expect(settings.options).toContainEqual({ name: 'UCI_LimitStrength', value: 'true' })
    expect(settings.options).toContainEqual({ name: 'UCI_Elo', value: '1600' })
  })

  it('returns full-strength settings for hard', () => {
    const settings = getEngineSettings('hard')
    expect(settings.options).toContainEqual({ name: 'UCI_LimitStrength', value: 'false' })
    expect(settings.options).toContainEqual({ name: 'Skill Level', value: '20' })
  })

  it('gives every difficulty the same option names so none leaks into the next game', () => {
    const nameSets = DIFFICULTIES.map((difficulty) =>
      getEngineSettings(difficulty).options.map((option) => option.name).sort().join(','),
    )
    expect(new Set(nameSets).size).toBe(1)
  })

  it('takes the same option names for analysis, at full strength', () => {
    expect(ANALYSIS_OPTIONS.map((option) => option.name).sort()).toEqual(
      getEngineSettings('easy').options.map((option) => option.name).sort(),
    )
    expect(ANALYSIS_OPTIONS).toContainEqual({ name: 'Skill Level', value: '20' })
  })

  it('gets slower as the difficulty rises', () => {
    expect(getEngineSettings('easy').moveTimeMs).toBeLessThan(getEngineSettings('medium').moveTimeMs)
    expect(getEngineSettings('medium').moveTimeMs).toBeLessThan(getEngineSettings('hard').moveTimeMs)
  })
})
