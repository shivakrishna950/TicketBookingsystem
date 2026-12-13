import { act, render, screen } from '@testing-library/react'
import TaglineReveal from './TaglineReveal'
import { mockIntersectionObserver, mockReducedMotion } from '../test/intersection'

const words = () => screen.getAllByTestId('tagline-word')

describe('TaglineReveal', () => {
  it('keeps the full sentence readable as one heading', () => {
    mockReducedMotion(false)
    mockIntersectionObserver()
    render(<TaglineReveal lines={['When the last seat is gone,', 'it is gone.']} />)
    expect(screen.getByRole('heading', { name: 'When the last seat is gone, it is gone.' })).toBeInTheDocument()
  })

  it('lights up each word on its own as it crosses the trigger line', () => {
    mockReducedMotion(false)
    const io = mockIntersectionObserver()
    render(<TaglineReveal lines={['Seats go fast', 'today']} />)
    expect(words()).toHaveLength(4)
    expect(words().every((w) => w.dataset.active === 'false')).toBe(true)
    act(() => io.enter(words()[0]))
    expect(words().map((w) => w.dataset.active)).toEqual(['true', 'false', 'false', 'false'])
  })

  it('shows every word at full colour for reduced motion', () => {
    mockReducedMotion(true)
    mockIntersectionObserver()
    render(<TaglineReveal lines={['Seats go fast', 'today']} />)
    expect(words().every((w) => w.dataset.active === 'true')).toBe(true)
  })
})
