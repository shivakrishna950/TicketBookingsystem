import { Link } from 'react-router-dom'
import { ArrowLeftIcon } from '@phosphor-icons/react'
import Logo from '../components/Logo'

/** Branded 404 with a clear way back. */
export default function NotFoundPage() {
  return (
    <main id="main" className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 text-center">
      <title>Page not found · Eventra</title>
      <Link to="/" aria-label="Eventra home">
        <Logo />
      </Link>
      <p className="font-mono heading-1 text-accent">404</p>
      <div className="max-w-md space-y-3">
        <h1 className="heading-4 text-fg">Page not found</h1>
        <p className="body-3 text-muted">This page does not exist or has moved. The events are still where you left them.</p>
      </div>
      <Link to="/" className="btn-primary">
        <ArrowLeftIcon className="h-4 w-4" weight="bold" aria-hidden="true" /> Back to home
      </Link>
    </main>
  )
}
