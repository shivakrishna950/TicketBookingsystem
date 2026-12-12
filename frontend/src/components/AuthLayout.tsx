import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

/** Split-screen layout shared by the login and register pages. */
export default function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-brand-600 via-fuchsia-700 to-accent-500 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" aria-hidden="true" />
        <div className="absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-black/20 blur-3xl" aria-hidden="true" />
        <Link to="/" className="relative text-2xl font-extrabold tracking-tight text-white">
          🎟️ Eventra
        </Link>
        <div className="relative space-y-4">
          <h2 className="text-4xl font-extrabold leading-tight text-white">Your next great night out starts here.</h2>
          <p className="max-w-md text-lg text-white/80">Concerts, conferences, sports and theatre. Find it, book it, done in seconds.</p>
        </div>
        <p className="relative text-sm text-white/60">Secure booking · Instant confirmation · Easy cancellation</p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm space-y-8">
          <div className="space-y-2">
            <p className="text-2xl font-extrabold tracking-tight lg:hidden">🎟️ Eventra</p>
            <h1 className="text-3xl font-bold text-white">{title}</h1>
            <p className="text-slate-400">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
