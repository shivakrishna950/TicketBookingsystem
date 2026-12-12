import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/auth-context'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-1.5 text-sm font-medium transition ${isActive ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/80 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6" aria-label="Main">
        <NavLink to="/" className="text-xl font-extrabold tracking-tight">
          <span aria-hidden="true">🎟️ </span>
          <span className="bg-gradient-to-r from-brand-400 to-accent-500 bg-clip-text text-transparent">Eventra</span>
        </NavLink>

        <div className="order-3 flex w-full gap-1 sm:order-none sm:w-auto">
          <NavLink to="/" end className={linkClass}>
            Events
          </NavLink>
          <NavLink to="/bookings" className={linkClass}>
            My bookings
          </NavLink>
        </div>

        <div className="ml-auto flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium text-white">{user?.name}</p>
            <p className="text-xs text-slate-500">{user?.email}</p>
          </div>
          {isAdmin && <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-300 ring-1 ring-amber-500/30">Admin</span>}
          <button type="button" className="btn-secondary px-3 py-1.5" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </nav>
    </header>
  )
}
