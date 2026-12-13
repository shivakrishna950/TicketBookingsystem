import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import LoginPage from './LoginPage'
import { AuthProvider } from '../context/AuthContext'
import { ThemeProvider } from '../context/ThemeProvider'
import * as authApi from '../api/auth'
import { ApiError } from '../api/client'

vi.mock('../api/auth')

function renderLogin() {
  render(
    <ThemeProvider>
    <AuthProvider>
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/events" element={<p>Events home</p>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
    </ThemeProvider>,
  )
}

describe('LoginPage', () => {
  it('logs in, stores the token and goes to the events page', async () => {
    vi.mocked(authApi.login).mockResolvedValue({
      token: 'jwt-token',
      user: { id: 'u1', name: 'Asha', email: 'asha@example.com', role: 'USER' },
    })
    renderLogin()

    await userEvent.type(screen.getByLabelText(/email/i), 'asha@example.com')
    await userEvent.type(screen.getByLabelText(/password/i), 'secret123')
    await userEvent.click(screen.getByRole('button', { name: /log in/i }))

    expect(await screen.findByText('Events home')).toBeInTheDocument()
    expect(authApi.login).toHaveBeenCalledWith('asha@example.com', 'secret123')
    expect(localStorage.getItem('eventra.token')).toBe('jwt-token')
  })

  it('shows the error from the server', async () => {
    vi.mocked(authApi.login).mockRejectedValue(new ApiError('Invalid email or password', 401))
    renderLogin()

    await userEvent.type(screen.getByLabelText(/email/i), 'asha@example.com')
    await userEvent.type(screen.getByLabelText(/password/i), 'wrong')
    await userEvent.click(screen.getByRole('button', { name: /log in/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password')
  })

  it('validates the form with zod before calling the API', async () => {
    renderLogin()
    await userEvent.type(screen.getByLabelText(/email/i), 'not-an-email')
    await userEvent.click(screen.getByRole('button', { name: /log in/i }))

    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument()
    expect(screen.getByText('Enter your password')).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toHaveAttribute('aria-invalid', 'true')
    expect(authApi.login).not.toHaveBeenCalled()
  })

  it('clears a field error as soon as the value becomes valid', async () => {
    renderLogin()
    await userEvent.click(screen.getByRole('button', { name: /log in/i }))
    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument()

    await userEvent.type(screen.getByLabelText(/email/i), 'asha@example.com')
    expect(screen.queryByText('Enter a valid email address')).not.toBeInTheDocument()
  })

  it('explains a slow first login while the server wakes up', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    vi.mocked(authApi.login).mockReturnValue(new Promise(() => {}))
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderLogin()

    await user.type(screen.getByLabelText(/email/i), 'asha@example.com')
    await user.type(screen.getByLabelText(/password/i), 'secret123')
    await user.click(screen.getByRole('button', { name: /log in/i }))
    expect(screen.queryByText(/waking up/i)).not.toBeInTheDocument()

    await act(async () => {
      vi.advanceTimersByTime(4000)
    })
    expect(screen.getByText(/waking up/i)).toBeInTheDocument()
    vi.useRealTimers()
  })
})
