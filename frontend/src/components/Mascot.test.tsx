import { act, fireEvent, render } from '@testing-library/react'
import Mascot from './Mascot'
import { FIRST_VISIT_DELAY_MS } from '../lib/mascot'

function mockReducedMotion(reduced: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: query.includes('reduce') ? reduced : false,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }))
}

describe('Mascot', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('is hidden at first, then comes out to play', () => {
    mockReducedMotion(false)
    const { container } = render(<Mascot />)
    expect(container.querySelector('[data-mascot]')).toBeNull()
    act(() => vi.advanceTimersByTime(FIRST_VISIT_DELAY_MS))
    expect(container.querySelector('[data-mascot]')).not.toBeNull()
  })

  it('is decorative: hidden from screen readers and never catches clicks', () => {
    mockReducedMotion(false)
    const { container } = render(<Mascot />)
    act(() => vi.advanceTimersByTime(FIRST_VISIT_DELAY_MS))
    const mascot = container.querySelector('[data-mascot]') as HTMLElement
    expect(mascot).toHaveAttribute('aria-hidden', 'true')
    expect(mascot.className).toContain('pointer-events-none')
  })

  it('disappears when its little act is over', () => {
    mockReducedMotion(false)
    const { container } = render(<Mascot />)
    act(() => vi.advanceTimersByTime(FIRST_VISIT_DELAY_MS))
    fireEvent.animationEnd(container.querySelector('[data-mascot]') as HTMLElement)
    expect(container.querySelector('[data-mascot]')).toBeNull()
  })

  it('never appears for people who prefer reduced motion', () => {
    mockReducedMotion(true)
    const { container } = render(<Mascot />)
    act(() => vi.advanceTimersByTime(10 * 60 * 1000))
    expect(container.querySelector('[data-mascot]')).toBeNull()
  })
})
