import { NavLink, useNavigate } from 'react-router-dom'
import { CalendarDays, LogOut, Ticket } from 'lucide-react'
import { useAuth } from '../context/auth-context'
import Logo from './Logo'
import ThemeToggle from './ThemeToggle'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition ${
    isActive ? 'bg-brand-500/10 text-brand-700 dark:text-brand-400' : 'text-muted hover:bg-subtle hover:text-fg'
  }`

function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('')
}

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/75 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6" aria-label="Main">
        <NavLink to="/" aria-label="Eventra home">
          <Logo />
        </NavLink>

        <div className="order-3 flex w-full gap-1 sm:order-none sm:w-auto">
          <NavLink to="/" end className={linkClass}>
            <CalendarDays className="h-4 w-4" aria-hidden="true" /> Events
          </NavLink>
          <NavLink to="/bookings" className={linkClass}>
            <Ticket className="h-4 w-4" aria-hidden="true" /> My bookings
          </NavLink>
        </div>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface py-1 pl-1 pr-3 shadow-sm">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 text-xs font-bold text-white" aria-hidden="true">
              {initials(user?.name)}
            </span>
            <div className="hidden leading-tight sm:block">
              <p className="text-sm font-semibold text-fg">{user?.name}</p>
              <p className="text-xs text-muted">{isAdmin ? 'Administrator' : user?.email}</p>
            </div>
            {isAdmin && (
              <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-bold text-amber-700 ring-1 ring-amber-500/30 dark:text-amber-300">Admin</span>
            )}
          </div>
          <button type="button" className="btn-secondary h-9 px-3" onClick={handleLogout} aria-label="Log out" title="Log out">
            <LogOut className="h-4 w-4" />
            <span className="hidden md:inline">Log out</span>
          </button>
        </div>
      </nav>
    </header>
  )
}
