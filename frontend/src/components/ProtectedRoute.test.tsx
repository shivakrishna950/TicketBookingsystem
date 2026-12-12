import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './ProtectedRoute'
import { AuthProvider } from '../context/AuthContext'

function renderAt(path: string) {
  render(
    <AuthProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/login" element={<p>Login page</p>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/bookings" element={<p>My bookings</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  )
}

describe('ProtectedRoute', () => {
  it('sends logged-out visitors to the login page', () => {
    renderAt('/bookings')
    expect(screen.getByText('Login page')).toBeInTheDocument()
  })

  it('shows the page to logged-in users', () => {
    localStorage.setItem('eventra.token', 't')
    localStorage.setItem('eventra.user', JSON.stringify({ id: 'u', name: 'A', email: 'a@b.c', role: 'USER' }))
    renderAt('/bookings')
    expect(screen.getByText('My bookings')).toBeInTheDocument()
  })
})
