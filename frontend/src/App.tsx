import { lazy, Suspense, useEffect } from 'react'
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
import Mascot from './components/Mascot'
import { warmUpApi } from './api/warmup'

// Logged-in and secondary pages load on demand, so the landing page downloads less code.
const EventsPage = lazy(() => import('./pages/EventsPage'))
const MyBookingsPage = lazy(() => import('./pages/MyBookingsPage'))
const LegalPage = lazy(() => import('./pages/LegalPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

/** Shown while a page's code loads; shaped like a page, not a spinner. */
function PageSkeleton() {
  return (
    <div className="mx-auto w-full max-w-6xl animate-pulse space-y-6 px-6 py-24" role="status" aria-label="Loading">
      <div className="h-12 w-2/3 rounded-xl bg-subtle" />
      <div className="h-6 w-1/2 rounded-lg bg-subtle" />
      <div className="h-64 rounded-2xl bg-subtle" />
    </div>
  )
}

/** Login and register are only for visitors; logged-in users go straight to the events. */
function GuestOnly({ children }: { children: React.ReactElement }) {
  const { user } = useAuth()
  return user ? <Navigate to="/events" replace /> : children
}

export default function App() {
  // Start waking the API as soon as the site opens (see api/warmup.ts).
  useEffect(warmUpApi, [])

  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <a href="#main" className="sr-only z-50 rounded-lg bg-brand-500 px-3 py-2 button-sm text-black focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
            Skip to content
          </a>
          <BrowserRouter>
            <Suspense fallback={<PageSkeleton />}>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route
                  path="/login"
                  element={
                    <GuestOnly>
                      <LoginPage />
                    </GuestOnly>
                  }
                />
                <Route
                  path="/register"
                  element={
                    <GuestOnly>
                      <RegisterPage />
                    </GuestOnly>
                  }
                />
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
            </Suspense>
          </BrowserRouter>
          <Mascot />
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
