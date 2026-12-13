import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Navbar from './Navbar'
import { AuthContext, type AuthContextValue } from '../context/auth-context'
import { ThemeProvider } from '../context/ThemeProvider'

function renderNav(path = '/events') {
  const value = { user: { id: 'u1', name: 'Asha Rao', email: 'a@x.com', role: 'USER' }, isAdmin: false, login: vi.fn(), register: vi.fn(), logout: vi.fn() } as unknown as AuthContextValue
  render(
    <ThemeProvider>
      <AuthContext.Provider value={value}>
        <MemoryRouter initialEntries={[path]}>
          <Navbar />
        </MemoryRouter>
      </AuthContext.Provider>
    </ThemeProvider>,
  )
}

describe('Navbar', () => {
  it('marks the current page', () => {
    renderNav('/bookings')
    expect(screen.getAllByRole('link', { name: /my bookings/i })[0]).toHaveAttribute('aria-current', 'page')
  })

  it('opens and closes a full height mobile menu', async () => {
    renderNav()
    const toggle = screen.getByRole('button', { name: /open menu/i })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(toggle)
    expect(screen.getByRole('button', { name: /close menu/i })).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('dialog', { name: /menu/i })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /close menu/i }))
    expect(screen.queryByRole('dialog', { name: /menu/i })).not.toBeInTheDocument()
  })
})
