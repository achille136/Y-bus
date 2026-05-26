import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'

const linkClass = ({ isActive }) =>
  [
    'rounded-md px-3 py-2 text-sm font-medium transition',
    isActive
      ? 'bg-sky-100 text-sky-950 ring-1 ring-sky-300'
      : 'text-slate-700 hover:bg-slate-100',
  ].join(' ')

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    navigate('/', { replace: true })
  }

  const nav = (
    <>
      <NavLink to="/booking" className={linkClass} onClick={() => setMenuOpen(false)}>
        Book ticket
      </NavLink>
      {user?.userRole === 'Admin' ? (
        <>
          <NavLink to="/manager" className={linkClass} onClick={() => setMenuOpen(false)}>
            Admin panel
          </NavLink>
          <NavLink to="/reports" className={linkClass} onClick={() => setMenuOpen(false)}>
            Reports
          </NavLink>
        </>
      ) : null}
      {user ? (
        <button
          type="button"
          onClick={() => {
            setMenuOpen(false)
            handleLogout()
          }}
          className="rounded-md px-3 py-2 text-left text-sm font-medium text-rose-700 hover:bg-rose-50"
        >
          Logout
        </button>
      ) : (
        <NavLink to="/login" className={linkClass} onClick={() => setMenuOpen(false)}>
          Login
        </NavLink>
      )}
    </>
  )

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-950">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="flex items-center gap-3">
            
            <span>
              <span className="block text-lg font-semibold leading-tight">Y Bus</span>
            
            </span>
          </Link>

          <button
            type="button"
            className="inline-flex rounded-md border border-slate-300 p-2 text-slate-700 md:hidden"
            aria-label="Toggle menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="text-lg leading-none">{menuOpen ? 'X' : '='}</span>
          </button>

          <nav className="hidden items-center gap-1 md:flex">{nav}</nav>
        </div>
        {menuOpen ? (
          <div className="flex flex-col gap-1 border-t border-slate-200 px-4 py-3 md:hidden">{nav}</div>
        ) : null}
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
