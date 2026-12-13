import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { LightningIcon, ShieldCheckIcon, ArrowCounterClockwiseIcon } from '@phosphor-icons/react'
import Logo from './Logo'
import ThemeToggle from './ThemeToggle'
import TicketStack from './TicketStack'

const perks = [
  { icon: LightningIcon, text: 'Book in three steps' },
  { icon: ShieldCheckIcon, text: 'Your seat is locked while you book' },
  { icon: ArrowCounterClockwiseIcon, text: 'Free cancellation until the show starts' },
]

/** Split screen layout shared by the login and register pages. */
export default function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="hidden flex-col justify-between gap-12 overflow-hidden border-r border-line bg-surface p-12 lg:flex">
        <Link to="/" aria-label="Eventra home" className="self-start">
          <Logo />
        </Link>
        <TicketStack className="mx-auto" />
        <div className="max-w-md space-y-6">
          <h2 className="heading-4 text-fg">
            Your next great night out
            <br />
            starts with one seat.
          </h2>
          <ul className="space-y-3">
            {perks.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 body-5 text-soft">
                <Icon className="h-5 w-5 text-accent" weight="bold" aria-hidden="true" /> {text}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <main id="main" className="flex flex-col">
        <header className="flex items-center justify-between p-6">
          <Link to="/" aria-label="Eventra home" className="lg:invisible">
            <Logo />
          </Link>
          <ThemeToggle />
        </header>
        <div className="flex flex-1 items-center justify-center px-6 pb-12">
          <div className="w-full max-w-md animate-fade-up space-y-8">
            <div className="space-y-2">
              <h1 className="heading-4 text-fg">{title}</h1>
              <p className="body-3 text-muted">{subtitle}</p>
            </div>
            <div className="card space-y-6 p-6 sm:p-8">{children}</div>
          </div>
        </div>
      </main>
    </div>
  )
}
