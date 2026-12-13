import { Link } from 'react-router-dom'
import Logo from './Logo'

/** Site footer with the legal links (privacy and terms). */
export default function Footer() {
  return (
    <footer className="border-t border-line px-6 py-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Logo />
          <p className="caption-5 text-muted">Tickets for concerts, conferences, sports and theatre across India.</p>
        </div>
        <nav aria-label="Legal" className="flex gap-6 caption-1 text-muted">
          <Link to="/privacy" className="transition duration-300 hover:text-fg">
            Privacy policy
          </Link>
          <Link to="/terms" className="transition duration-300 hover:text-fg">
            Terms of use
          </Link>
        </nav>
      </div>
    </footer>
  )
}
