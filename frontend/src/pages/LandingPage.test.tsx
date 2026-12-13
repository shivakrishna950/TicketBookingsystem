import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import LandingPage from './LandingPage'
import { AuthContext, type AuthContextValue } from '../context/auth-context'
import { ThemeProvider } from '../context/ThemeProvider'
import { mockIntersectionObserver, mockReducedMotion } from '../test/intersection'

function renderLanding(user: AuthContextValue['user'] = null) {
  const value = { user, isAdmin: false, login: vi.fn(), register: vi.fn(), logout: vi.fn() } as unknown as AuthContextValue
  render(
    <ThemeProvider>
      <AuthContext.Provider value={value}>
        <MemoryRouter>
          <LandingPage />
        </MemoryRouter>
      </AuthContext.Provider>
    </ThemeProvider>,
  )
}

describe('LandingPage', () => {
  beforeEach(() => {
    mockReducedMotion(true)
    mockIntersectionObserver()
  })

  it('leads with one headline and one primary action', () => {
    renderLanding()
    expect(screen.getByRole('heading', { level: 1, name: /the last seats go fast/i })).toBeInTheDocument()
    const hero = screen.getByRole('region', { name: /the last seats go fast/i })
    const ctas = within(hero).getAllByRole('link', { name: /create free account/i })
    expect(ctas).toHaveLength(1)
    expect(ctas[0]).toHaveAttribute('href', '/register')
  })

  it('repeats the same call to action at the bottom of the page', () => {
    renderLanding()
    const all = screen.getAllByRole('link', { name: /create free account/i })
    expect(all.length).toBeGreaterThanOrEqual(2)
    all.forEach((link) => expect(link).toHaveAttribute('href', '/register'))
  })

  it('answers common questions in the FAQ', () => {
    renderLanding()
    expect(screen.getByRole('heading', { name: /questions/i })).toBeInTheDocument()
    expect(screen.getByText(/can i cancel a booking\?/i)).toBeInTheDocument()
    expect(screen.getByText(/what happens if two people try to book the last seat\?/i)).toBeInTheDocument()
  })

  it('sends logged in visitors straight to their events instead', () => {
    renderLanding({ id: 'u1', name: 'Asha', email: 'a@x.com', role: 'USER' })
    expect(screen.queryByRole('link', { name: /create free account/i })).not.toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: /go to your events/i })[0]).toHaveAttribute('href', '/events')
  })

  it('links to the privacy policy and terms in the footer', () => {
    renderLanding()
    const footer = screen.getByRole('contentinfo')
    expect(within(footer).getByRole('link', { name: /privacy/i })).toHaveAttribute('href', '/privacy')
    expect(within(footer).getByRole('link', { name: /terms/i })).toHaveAttribute('href', '/terms')
  })
})
