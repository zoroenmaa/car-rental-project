import { createElement } from 'react'
import { Outlet, Link, NavLink } from 'react-router-dom'
import { useAuth, SignInButton, SignUpButton, UserButton } from '@clerk/react'
import { CarFront, LayoutDashboard, Ticket } from 'lucide-react'
import { useProfile } from '../hooks/useProfile'

function NavItem({ to, icon, label }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        [
          'inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition',
          isActive
            ? 'bg-sky-100 text-sky-800 ring-1 ring-sky-200'
            : 'text-slate-600 hover:bg-white hover:text-slate-900'
        ].join(' ')
      }
    >
      {createElement(icon, { size: 16 })}
      {label}
    </NavLink>
  )
}

export default function Layout() {
  const { isLoaded, isSignedIn } = useAuth()
  const { profile, isAdmin } = useProfile()

  return (
    <div className="relative min-h-screen overflow-x-hidden text-slate-900">
      <div className="pointer-events-none absolute -left-28 top-24 h-64 w-64 rounded-full bg-cyan-300/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 top-16 h-60 w-60 rounded-full bg-orange-300/35 blur-3xl" />

      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link to="/" className="inline-flex items-center gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-sky-700 text-white shadow-lg shadow-sky-500/30">
              <CarFront size={20} />
            </span>
            <div>
              <p className="heading-display text-lg font-extrabold leading-tight text-slate-900">RideFlex</p>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">City Rental Studio</p>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            <NavItem to="/" icon={CarFront} label="Fleet" />
            {isLoaded && isSignedIn && <NavItem to="/my-bookings" icon={Ticket} label="Bookings" />}
            {isLoaded && isSignedIn && isAdmin && <NavItem to="/admin" icon={LayoutDashboard} label="Admin" />}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {isLoaded && isSignedIn ? (
              <>
                <div className="hidden rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-600 sm:block">
                  {profile?.full_name || 'Driver'}
                </div>
                <UserButton />
              </>
            ) : (
              <>
                <SignInButton mode="modal">
                  <button type="button" className="btn-ghost">
                    Login
                  </button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <button type="button" className="btn-primary hidden sm:inline-flex">
                    Create Account
                  </button>
                </SignUpButton>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto border-t border-slate-100 px-4 py-2 md:hidden">
          <NavItem to="/" icon={CarFront} label="Fleet" />
          {isLoaded && isSignedIn && <NavItem to="/my-bookings" icon={Ticket} label="Bookings" />}
          {isLoaded && isSignedIn && isAdmin && <NavItem to="/admin" icon={LayoutDashboard} label="Admin" />}
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-12 pt-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200/70 bg-white/65 py-7 text-center">
        <p className="text-sm text-slate-500">RideFlex {new Date().getFullYear()} - Fast, clean, and reliable rentals.</p>
      </footer>
    </div>
  )
}
