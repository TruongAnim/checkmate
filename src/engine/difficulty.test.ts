import { describe, expect, it } from 'vitest'
import { getEngineSettings } from './difficulty'

describe('getEngineSettings', () => {
  it('returns weak, fast settings for easy', () => {
    const settings = getEngineSettings('easy')
    expect(settings.moveTimeMs).toBe(300)
    expect(settings.options).toContainEqual({ name: 'UCI_LimitStrength', value: 'true' })
    expect(settings.options).toContainEqual({ name: 'UCI_Elo', value: '800' })
  })

  it('returns mid-strength settings for medium', () => {
    const settings = getEngineSettings('medium')
    expect(settings.moveTimeMs).toBe(800)
    expect(settings.options).toContainEqual({ name: 'UCI_Elo', value: '1500' })
  })

  it('returns full-strength settings for hard', () => {
    const settings = getEngineSettings('hard')
    expect(settings.moveTimeMs).toBe(2000)
    expect(settings.options).toContainEqual({ name: 'UCI_LimitStrength', value: 'false' })
    expect(settings.options).toContainEqual({ name: 'Skill Level', value: '20' })
  })
})
