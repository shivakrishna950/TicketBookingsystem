import { pickAppearance, FIRST_VISIT_DELAY_MS, MIN_GAP_MS, MAX_GAP_MS } from './mascot'

/** A fake random source returning the given values in order. */
const seq = (...values: number[]) => {
  let i = 0
  return () => values[i++ % values.length]
}

describe('pickAppearance', () => {
  it('chooses a peek for low rolls and a walk for high rolls', () => {
    expect(pickAppearance(seq(0.1, 0.5, 0.5)).act).toBe('peek')
    expect(pickAppearance(seq(0.9, 0.5, 0.5)).act).toBe('walk')
  })

  it('walks left-to-right or right-to-left at random', () => {
    expect(pickAppearance(seq(0.9, 0.2, 0.5)).direction).toBe('right')
    expect(pickAppearance(seq(0.9, 0.8, 0.5)).direction).toBe('left')
  })

  it('peeks somewhere between 10% and 85% across the screen', () => {
    expect(pickAppearance(seq(0.1, 0.5, 0)).position).toBe(10)
    expect(pickAppearance(seq(0.1, 0.5, 1)).position).toBe(85)
  })

  it('waits a random, bounded time before coming back', () => {
    expect(pickAppearance(seq(0.1, 0.5, 0.5, 0)).delayMs).toBe(MIN_GAP_MS)
    expect(pickAppearance(seq(0.1, 0.5, 0.5, 1)).delayMs).toBe(MAX_GAP_MS)
  })

  it('first shows up soon after the page loads', () => {
    expect(FIRST_VISIT_DELAY_MS).toBeLessThan(MIN_GAP_MS)
  })
})
