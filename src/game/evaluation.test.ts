import { describe, expect, it } from 'vitest'
import { evaluationToWhitePercent, formatEvaluation } from './evaluation'

describe('evaluationToWhitePercent', () => {
  it('is even with no evaluation', () => {
    expect(evaluationToWhitePercent(null, 'w')).toBe(50)
  })

  it('flips the sign when black is to move, because scores are side-to-move relative', () => {
    expect(evaluationToWhitePercent({ type: 'cp', value: 200 }, 'w')).toBe(60)
    expect(evaluationToWhitePercent({ type: 'cp', value: 200 }, 'b')).toBe(40)
  })

  it('clamps runaway scores so the bar never leaves the track', () => {
    expect(evaluationToWhitePercent({ type: 'cp', value: 99_999 }, 'w')).toBe(100)
    expect(evaluationToWhitePercent({ type: 'cp', value: -99_999 }, 'w')).toBe(0)
  })

  it('pins the bar when a mate is found', () => {
    expect(evaluationToWhitePercent({ type: 'mate', value: 3 }, 'w')).toBe(98)
    expect(evaluationToWhitePercent({ type: 'mate', value: -3 }, 'w')).toBe(2)
    expect(evaluationToWhitePercent({ type: 'mate', value: 3 }, 'b')).toBe(2)
  })
})

describe('formatEvaluation', () => {
  it('reads in pawns, from white’s point of view', () => {
    expect(formatEvaluation({ type: 'cp', value: 150 }, 'w')).toBe('+1.5')
    expect(formatEvaluation({ type: 'cp', value: 150 }, 'b')).toBe('-1.5')
    expect(formatEvaluation({ type: 'cp', value: 0 }, 'w')).toBe('0.0')
  })

  it('reports mate distance', () => {
    expect(formatEvaluation({ type: 'mate', value: 4 }, 'w')).toBe('M4')
    expect(formatEvaluation({ type: 'mate', value: -4 }, 'w')).toBe('-M4')
    expect(formatEvaluation({ type: 'mate', value: 4 }, 'b')).toBe('-M4')
  })
})
