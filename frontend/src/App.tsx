import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/auth-context'
import { ToastProvider } from './components/Toast'
import { ThemeProvider } from './context/ThemeProvider'
import ProtectedRoute from './components/ProtectedRoute'
import AppLayout from './components/AppLayout'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import EventsPage from './pages/EventsPage'
import MyBookingsPage from './pages/MyBookingsPage'
import LegalPage from './pages/LegalPage'
import NotFoundPage from './pages/NotFoundPage'
import Mascot from './components/Mascot'

/** Login and register are only for visitors; logged-in users go straight to the events. */
function GuestOnly({ children }: { children: React.ReactElement }) {
  const { user } = useAuth()
  return user ? <Navigate to="/events" replace /> : children
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <a href="#main" className="sr-only z-50 rounded-lg bg-brand-500 px-3 py-2 button-sm text-black focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
            Skip to content
          </a>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<GuestOnly><LoginPage /></GuestOnly>} />
              <Route path="/register" element={<GuestOnly><RegisterPage /></GuestOnly>} />
              <Route path="/privacy" element={<LegalPage page="privacy" />} />
              <Route path="/terms" element={<LegalPage page="terms" />} />
              <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>
                  <Route path="/events" element={<EventsPage />} />
                  <Route path="/bookings" element={<MyBookingsPage />} />
                </Route>
              </Route>
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </BrowserRouter>
          <Mascot />
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
