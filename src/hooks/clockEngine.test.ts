// src/hooks/clockEngine.test.ts
import { describe, expect, it } from 'vitest'
import { createClockState, getTimedOutColor, switchActiveColor, tickClock } from './clockEngine'

describe('clockEngine', () => {
  it('creates a clock with equal time for both sides and the starting color active', () => {
    const state = createClockState(600, 5, 'w')
    expect(state.whiteMs).toBe(600_000)
    expect(state.blackMs).toBe(600_000)
    expect(state.activeColor).toBe('w')
  })

  it('ticks down only the active color', () => {
    let state = createClockState(600, 0, 'w')
    state = tickClock(state, 1000)
    expect(state.whiteMs).toBe(599_000)
    expect(state.blackMs).toBe(600_000)
  })

  it('never ticks below zero', () => {
    let state = createClockState(1, 0, 'w')
    state = tickClock(state, 5000)
    expect(state.whiteMs).toBe(0)
  })

  it('switches the active color and applies increment to the mover', () => {
    let state = createClockState(600, 5, 'w')
    state = switchActiveColor(state, 'w')
    expect(state.activeColor).toBe('b')
    expect(state.whiteMs).toBe(605_000)
    expect(state.blackMs).toBe(600_000)
  })

  it('detects a timed-out side', () => {
    const state = { whiteMs: 0, blackMs: 4000, activeColor: 'w' as const, incrementMs: 0 }
    expect(getTimedOutColor(state)).toBe('w')
  })

  it('reports no timeout while both sides have time left', () => {
    const state = createClockState(600, 0, 'w')
    expect(getTimedOutColor(state)).toBeNull()
  })
})
