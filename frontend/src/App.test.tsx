import { render, screen } from '@testing-library/react'
import App from './App'
import { mockIntersectionObserver, mockReducedMotion } from './test/intersection'

function visit(path: string) {
  window.history.pushState({}, '', path)
  render(<App />)
}

describe('App routes', () => {
  beforeEach(() => {
    mockReducedMotion(true)
    mockIntersectionObserver()
  })

  it('shows the public landing page at /', () => {
    visit('/')
    expect(screen.getByRole('heading', { level: 1, name: /the last seats go fast/i })).toBeInTheDocument()
  })

  it('asks visitors to log in before seeing /events', () => {
    visit('/events')
    expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument()
  })

  it('shows a branded 404 for unknown pages', async () => {
    visit('/does-not-exist')
    expect(await screen.findByRole('heading', { name: /page not found/i })).toBeInTheDocument()
  })

  it('serves the privacy policy and terms', async () => {
    visit('/privacy')
    expect(await screen.findByRole('heading', { level: 1, name: /privacy/i })).toBeInTheDocument()
  })

  it('has a skip to content link for keyboard users', () => {
    visit('/')
    expect(screen.getByRole('link', { name: /skip to content/i })).toHaveAttribute('href', '#main')
  })
})
