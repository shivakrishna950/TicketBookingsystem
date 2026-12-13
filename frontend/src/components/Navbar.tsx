import { useEffect, useState, type CSSProperties } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { CalendarBlankIcon, SignOutIcon, TicketIcon } from '@phosphor-icons/react'
import { useAuth } from '../context/auth-context'
import Logo from './Logo'
import ThemeToggle from './ThemeToggle'

interface NavItem {
  to: string
  label: string
  icon?: typeof TicketIcon
  /** Plain anchor on the same page (landing sections) instead of a route. */
  anchor?: boolean
}

const APP_LINKS: NavItem[] = [
  { to: '/events', label: 'Events', icon: CalendarBlankIcon },
  { to: '/bookings', label: 'My bookings', icon: TicketIcon },
]
const LANDING_LINKS: NavItem[] = [
  { to: '#how-it-works', label: 'How it works', anchor: true },
  { to: '#faq', label: 'FAQ', anchor: true },
]

const linkClass = ({ isActive }: { isActive: boolean }, large = false) =>
  `inline-flex items-center gap-2 rounded-lg transition duration-300 ${large ? 'heading-5 px-4 py-3' : 'button-sm px-3 py-2'} ${
    isActive ? 'bg-subtle text-fg' : 'text-muted hover:bg-subtle hover:text-fg'
  }`

function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('')
}

/** Two lines drawn in CSS that turn into an X (and back) on the base easing curve. */
function MenuIcon({ open }: { open: boolean }) {
  const line = 'absolute left-1/2 h-0.5 w-5 -translate-x-1/2 rounded-full bg-current transition duration-500'
  return (
    <span className="relative block h-5 w-5" aria-hidden="true">
      <span className={`${line} ${open ? 'top-1/2 -translate-y-1/2 rotate-45' : 'top-1'}`} />
      <span className={`${line} ${open ? 'top-1/2 -translate-y-1/2 -rotate-45' : 'bottom-1'}`} />
    </span>
  )
}

/**
 * Floating navigation bar. "app" shows the logged-in pages and account controls;
 * "landing" shows the page sections and log in / go to events.
 */
export default function Navbar({ variant = 'app' }: { variant?: 'app' | 'landing' }) {
  const { user, isAdmin, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  // The menu belongs to the page it was opened on, so navigating away closes it without an effect.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === location.pathname
  const setOpen = (value: boolean) => setOpenOn(value ? location.pathname : null)
  const links = variant === 'app' ? APP_LINKS : LANDING_LINKS

  // Close on Escape and lock page scroll while the menu is open.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpenOn(null)
    document.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
    }
  }, [open])

  function handleLogout() {
    logout()
    navigate('/login')
  }

  const renderLink = (item: NavItem, large = false, style?: CSSProperties) => {
    const extra = large ? 'menu-link' : ''
    const Icon = item.icon
    const content = (
      <>
        {Icon && <Icon className="h-5 w-5" aria-hidden="true" />} {item.label}
      </>
    )
    return item.anchor ? (
      <a key={item.to} href={item.to} className={`${linkClass({ isActive: false }, large)} ${extra}`} style={style} onClick={() => setOpen(false)}>
        {content}
      </a>
    ) : (
      <NavLink key={item.to} to={item.to} className={(state) => `${linkClass(state, large)} ${extra}`} style={style}>
        {content}
      </NavLink>
    )
  }

  const accountAction =
    variant === 'landing' ? (
      user ? (
        <Link to="/events" className="btn-primary btn-sm">
          Go to your events
        </Link>
      ) : (
        <Link to="/login" className="btn-secondary btn-sm">
          Log in
        </Link>
      )
    ) : (
      <button type="button" className="btn-secondary btn-sm" onClick={handleLogout}>
        <SignOutIcon className="h-4 w-4" aria-hidden="true" /> Log out
      </button>
    )

  return (
    <header className="sticky top-0 z-40 px-4 pt-3">
      <nav className="mx-auto flex w-full max-w-fit items-center gap-2 rounded-2xl border border-line bg-surface/80 p-2 shadow-lg shadow-black/5 backdrop-blur-xl" aria-label="Main">
        <Link to="/" aria-label="Eventra home" className="rounded-lg px-2 py-1">
          <Logo />
        </Link>

        <div className="hidden items-center gap-1 md:flex">{links.map((item) => renderLink(item))}</div>

        <div className="ml-auto flex items-center gap-1 pl-4">
          <ThemeToggle />
          {variant === 'app' && user && (
            <span className="hidden items-center gap-2 rounded-lg bg-subtle py-1 pl-1 pr-3 md:flex" title={user.email}>
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-brand-500 caption-3 text-black" aria-hidden="true">
                {initials(user.name)}
              </span>
              <span className="body-5 text-fg">{user.name.split(' ')[0]}</span>
              {isAdmin && <span className="rounded-full bg-amber-500/15 px-2 py-0.5 caption-3 text-amber-700 dark:text-amber-300">Admin</span>}
            </span>
          )}
          <span className="hidden md:block">{accountAction}</span>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-fg transition duration-300 hover:bg-subtle active:scale-[0.98] md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen(!open)}
          >
            <MenuIcon open={open} />
          </button>
        </div>
      </nav>

      {open && (
        <div id="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 -z-10 flex flex-col bg-canvas/95 px-6 pb-8 pt-24 backdrop-blur-2xl md:hidden">
          <div className="flex flex-col gap-2">
            {links.map((item, i) => renderLink(item, true, { '--i': i } as CSSProperties))}
          </div>
          <div className="menu-link mt-auto space-y-4" style={{ '--i': links.length } as CSSProperties}>
            {variant === 'app' && user && (
              <p className="body-5 text-muted">
                Signed in as <span className="text-fg">{user.name}</span>
                {isAdmin && ' (admin)'}
              </p>
            )}
            <div className="[&>*]:w-full">{accountAction}</div>
          </div>
        </div>
      )}
    </header>
  )
}
