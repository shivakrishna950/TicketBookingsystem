import { act, render, screen } from '@testing-library/react'
import Reveal from './Reveal'
import { mockIntersectionObserver, mockReducedMotion } from '../test/intersection'

describe('Reveal', () => {
  it('starts hidden and reveals once when scrolled into view', () => {
    mockReducedMotion(false)
    const io = mockIntersectionObserver()
    render(<Reveal>Section</Reveal>)
    const el = screen.getByText('Section')
    expect(el).toHaveAttribute('data-revealed', 'false')
    act(() => io.enter(el))
    expect(el).toHaveAttribute('data-revealed', 'true')
    expect(io.observedCount()).toBe(0)
  })

  it('shows content straight away for reduced motion', () => {
    mockReducedMotion(true)
    mockIntersectionObserver()
    render(<Reveal>Section</Reveal>)
    expect(screen.getByText('Section')).toHaveAttribute('data-revealed', 'true')
  })
})
