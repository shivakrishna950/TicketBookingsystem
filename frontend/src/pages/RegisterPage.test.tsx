import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import RegisterPage from './RegisterPage'
import { AuthProvider } from '../context/AuthContext'
import { ThemeProvider } from '../context/ThemeProvider'
import * as authApi from '../api/auth'

vi.mock('../api/auth')

function renderRegister() {
  render(
    <ThemeProvider>
    <AuthProvider>
      <MemoryRouter initialEntries={['/register']}>
        <Routes>
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/events" element={<p>Events home</p>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
    </ThemeProvider>,
  )
}

describe('RegisterPage', () => {
  it('creates an account and logs the user in', async () => {
    vi.mocked(authApi.register).mockResolvedValue({
      token: 't',
      user: { id: 'u1', name: 'Asha', email: 'asha@example.com', role: 'USER' },
    })
    renderRegister()

    await userEvent.type(screen.getByLabelText(/full name/i), 'Asha')
    await userEvent.type(screen.getByLabelText(/email/i), 'asha@example.com')
    await userEvent.type(screen.getByLabelText(/^password/i), 'secret123')
    await userEvent.type(screen.getByLabelText(/confirm password/i), 'secret123')
    await userEvent.click(screen.getByRole('button', { name: /create account/i }))

    expect(await screen.findByText('Events home')).toBeInTheDocument()
    expect(authApi.register).toHaveBeenCalledWith('Asha', 'asha@example.com', 'secret123')
  })

  it('shows a zod validation message under each invalid field', async () => {
    renderRegister()
    await userEvent.type(screen.getByLabelText(/email/i), 'asha@')
    await userEvent.type(screen.getByLabelText(/^password/i), 'short')
    await userEvent.type(screen.getByLabelText(/confirm password/i), 'different')
    await userEvent.click(screen.getByRole('button', { name: /create account/i }))

    expect(screen.getByText('Enter your name')).toBeInTheDocument()
    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument()
    expect(screen.getByText('Password must be at least 8 characters')).toBeInTheDocument()
    expect(screen.getByText('Passwords do not match')).toBeInTheDocument()
    expect(screen.getByLabelText(/full name/i)).toHaveAttribute('aria-invalid', 'true')
    expect(authApi.register).not.toHaveBeenCalled()
  })

  it('shows the server error, e.g. an email that is already registered', async () => {
    const { ApiError } = await import('../api/client')
    vi.mocked(authApi.register).mockRejectedValue(new ApiError('This email is already registered', 409))
    renderRegister()
    await userEvent.type(screen.getByLabelText(/full name/i), 'Asha')
    await userEvent.type(screen.getByLabelText(/email/i), 'asha@example.com')
    await userEvent.type(screen.getByLabelText(/^password/i), 'secret123')
    await userEvent.type(screen.getByLabelText(/confirm password/i), 'secret123')
    await userEvent.click(screen.getByRole('button', { name: /create account/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent('This email is already registered')
  })
})
