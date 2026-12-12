import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'

/** Shell for logged-in pages: navbar, centred content and footer. */
export default function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <Outlet />
      </main>
      <footer className="border-t border-white/5 py-6 text-center text-xs text-slate-600">Eventra · Event ticket booking</footer>
    </div>
  )
}
