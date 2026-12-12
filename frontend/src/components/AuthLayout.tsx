import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { CalendarCheck, MapPin, ShieldCheck, Sparkles, Zap } from 'lucide-react'
import Logo from './Logo'
import Tilt from './Tilt'
import ThemeToggle from './ThemeToggle'

/** Decorative ticket shown on the showcase panel. */
function TicketPreview({ title, venue, date, price, tone, className }: { title: string; venue: string; date: string; price: string; tone: string; className: string }) {
  return (
    <div className={`w-72 rounded-2xl bg-white/95 p-1 shadow-2xl shadow-black/30 ${className}`} aria-hidden="true">
      <div className={`rounded-xl bg-gradient-to-br p-4 text-white ${tone}`}>
        <p className="text-xs font-medium uppercase tracking-widest text-white/80">Admit one</p>
        <p className="mt-1 font-display text-lg font-bold leading-tight">{title}</p>
      </div>
      <div className="flex items-center justify-between gap-3 border-t-2 border-dashed border-slate-200 px-4 py-3 text-slate-600">
        <div className="space-y-1 text-xs">
          <p className="flex items-center gap-1.5">
            <CalendarCheck className="h-3.5 w-3.5" /> {date}
          </p>
          <p className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" /> {venue}
          </p>
        </div>
        <span className="font-display text-lg font-extrabold text-slate-900">{price}</span>
      </div>
    </div>
  )
}

const perks = [
  { icon: Zap, text: 'Book in seconds' },
  { icon: ShieldCheck, text: 'Secure accounts' },
  { icon: Sparkles, text: 'Free cancellation before the show' },
]

/** Split-screen layout shared by the login and register pages. */
export default function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      {/* Showcase panel */}
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-brand-700 via-fuchsia-700 to-accent-500 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.15)_1px,transparent_0)] [background-size:24px_24px]" aria-hidden="true" />
        <div className="absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-white/15 blur-3xl" aria-hidden="true" />
        <div className="absolute -bottom-40 -left-20 h-[28rem] w-[28rem] rounded-full bg-indigo-900/40 blur-3xl" aria-hidden="true" />

        <Link to="/" className="relative">
          <Logo light />
        </Link>

        <Tilt max={14} glare={false} className="my-10 h-72">
          <div className="tilt-depth absolute left-0 top-6 [--depth:40px]">
            <TicketPreview title="Indie Nights Live" venue="Phoenix Arena" date="Fri, 7:00 pm" price="₹1,499" tone="from-fuchsia-500 to-indigo-600" className="-rotate-6 animate-float" />
          </div>
          <div className="tilt-depth absolute left-60 top-0 [--depth:70px]">
            <TicketPreview title="DevCon India" venue="HICC, Hyderabad" date="Sat, 9:00 am" price="₹4,999" tone="from-sky-500 to-teal-500" className="rotate-6 animate-float [animation-delay:1.5s]" />
          </div>
          <div className="tilt-depth absolute left-28 top-40 [--depth:110px]">
            <TicketPreview title="City Derby Final" venue="Salt Lake Stadium" date="Sun, 5:00 pm" price="₹599" tone="from-emerald-500 to-lime-500" className="-rotate-2 animate-float [animation-delay:3s]" />
          </div>
        </Tilt>

        <div className="relative space-y-6">
          <h2 className="max-w-md text-4xl font-extrabold leading-tight text-white">Your next great night out starts here.</h2>
          <p className="max-w-md text-lg text-white/80">Concerts, conferences, sports and theatre, all in one place.</p>
          <ul className="flex flex-wrap gap-2">
            {perks.map(({ icon: Icon, text }) => (
              <li key={text} className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-sm font-medium text-white ring-1 ring-white/20 backdrop-blur">
                <Icon className="h-4 w-4" aria-hidden="true" /> {text}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* Form panel */}
      <main className="relative flex flex-col overflow-hidden">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-500/15 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-accent-500/10 blur-3xl" aria-hidden="true" />
        <header className="relative flex items-center justify-between p-6">
          <Link to="/" className="lg:invisible">
            <Logo />
          </Link>
          <ThemeToggle />
        </header>
        <div className="relative flex flex-1 items-center justify-center px-6 pb-12">
          <div className="w-full max-w-md animate-fade-up space-y-8">
            <div className="space-y-2">
              <h1 className="text-3xl font-extrabold text-fg sm:text-4xl">{title}</h1>
              <p className="text-muted">{subtitle}</p>
            </div>
            <div className="card space-y-6 p-6 sm:p-8">{children}</div>
          </div>
        </div>
      </main>
    </div>
  )
}
