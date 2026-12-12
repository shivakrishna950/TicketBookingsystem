import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ThemeProvider } from './ThemeProvider'
import ThemeToggle from '../components/ThemeToggle'

function mockSystemTheme(prefersDark: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('dark') ? prefersDark : !prefersDark,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
}

const renderToggle = () =>
  render(
    <ThemeProvider>
      <ThemeToggle />
    </ThemeProvider>,
  )

describe('ThemeProvider and ThemeToggle', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    document.documentElement.className = ''
  })

  it('follows the system preference when the user has not chosen', () => {
    mockSystemTheme(false)
    renderToggle()
    expect(document.documentElement).not.toHaveClass('dark')
    expect(screen.getByRole('button', { name: 'Switch to dark mode' })).toBeInTheDocument()
  })

  it('uses dark mode when the system prefers it', () => {
    mockSystemTheme(true)
    renderToggle()
    expect(document.documentElement).toHaveClass('dark')
    expect(document.documentElement.style.colorScheme).toBe('dark')
  })

  it('a saved choice wins over the system preference', () => {
    mockSystemTheme(true)
    localStorage.setItem('eventra.theme', 'light')
    renderToggle()
    expect(document.documentElement).not.toHaveClass('dark')
  })

  it('toggles the theme and remembers the choice', async () => {
    mockSystemTheme(false)
    renderToggle()

    await userEvent.click(screen.getByRole('button', { name: 'Switch to dark mode' }))

    expect(document.documentElement).toHaveClass('dark')
    expect(localStorage.getItem('eventra.theme')).toBe('dark')
    expect(screen.getByRole('button', { name: 'Switch to light mode' })).toBeInTheDocument()
  })
})
