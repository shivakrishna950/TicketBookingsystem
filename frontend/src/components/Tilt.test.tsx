import { fireEvent, render, screen } from '@testing-library/react'
import Tilt from './Tilt'

function mockMotion(reduced: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: query.includes('reduce') ? reduced : true,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }))
}

function renderTilt() {
  render(
    <Tilt>
      <p>content</p>
    </Tilt>,
  )
  const el = screen.getByText('content').closest('[data-tilt]') as HTMLElement
  el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 100, right: 200, bottom: 100, x: 0, y: 0, toJSON: () => ({}) })
  return el
}

describe('Tilt', () => {
  it('tilts toward the pointer and resets when it leaves', () => {
    mockMotion(false)
    const el = renderTilt()
    fireEvent.pointerMove(el, { clientX: 200, clientY: 50 })
    expect(el.style.getPropertyValue('--tilt-y')).toBe('8deg')
    expect(el.dataset.tilting).toBe('true')
    fireEvent.pointerLeave(el)
    expect(el.style.getPropertyValue('--tilt-y')).toBe('0deg')
    expect(el.dataset.tilting).toBeUndefined()
  })

  it('stays flat for people who prefer reduced motion', () => {
    mockMotion(true)
    const el = renderTilt()
    fireEvent.pointerMove(el, { clientX: 200, clientY: 50 })
    expect(el.style.getPropertyValue('--tilt-y')).toBe('')
  })
})
