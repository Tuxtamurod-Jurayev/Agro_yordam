import {
  LayoutDashboard,
  LogOut,
  Menu,
  ScanLine,
  Sprout,
  UserRound,
  Users,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { isNativeApp } from '../services/runtime'
import { roleLabel } from '../utils/format'

export function Navbar() {
  const [open, setOpen] = useState(false)
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const isAdmin = user?.role === 'admin'
  const showAdminNavigation = isAdmin && !isNativeApp
  const brandTarget = showAdminNavigation ? '/dashboard' : '/'

  const navLinks = showAdminNavigation
    ? [
        { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/scan', label: 'Skaner', icon: ScanLine },
        { to: '/history', label: 'Tarix', icon: ScanLine },
        { to: '/admin/users', label: 'Userlar', icon: Users },
        { to: '/account', label: 'Profil', icon: UserRound },
      ]
    : [
        { to: '/', label: 'Bosh sahifa', icon: Sprout },
        { to: '/scan', label: 'Skaner', icon: ScanLine },
        { to: '/history', label: 'Tarix', icon: ScanLine },
        { to: '/account', label: 'Profil', icon: UserRound },
      ]

  async function handleSignOut() {
    await signOut()
    setOpen(false)
    navigate('/')
  }

  return (
    <header className="safe-top sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <NavLink to={brandTarget} className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-white">
            <Sprout className="h-4 w-4" />
          </div>
          <div className="leading-tight">
            <p className="font-display text-sm font-bold tracking-tight text-ink">Agro Yordam</p>
            <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">
              Plant Diagnostics
            </p>
          </div>
        </NavLink>

        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          aria-label={open ? 'Menyuni yopish' : 'Menyuni ochish'}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface text-ink md:hidden"
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>

        <div className="hidden items-center gap-4 md:flex">
          <nav className="flex items-center gap-1 rounded-xl border border-line bg-stone p-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-surface text-ink shadow-subtle'
                      : 'text-ink-secondary hover:text-ink'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="h-6 w-px bg-line" />

          {user ? (
            <div className="flex items-center gap-2.5">
              <div className="text-right leading-tight">
                <p className="text-sm font-medium text-ink">{user.name}</p>
                <p className="text-[11px] text-ink-muted">{roleLabel(user.role)}</p>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="button-secondary px-3 py-2 text-xs"
                title="Chiqish"
              >
                <LogOut className="h-3.5 w-3.5" />
                Chiqish
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <NavLink to="/auth" className="button-secondary py-2">
                Kirish
              </NavLink>
              <NavLink to="/scan" className="button-primary py-2">
                <ScanLine className="h-4 w-4" />
                Skan qilish
              </NavLink>
            </div>
          )}
        </div>
      </div>

      {open ? (
        <div className="border-t border-line bg-surface px-4 pb-4 pt-3 md:hidden">
          <nav className="grid gap-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive ? 'bg-accent-soft text-accent' : 'text-ink-secondary hover:bg-stone hover:text-ink'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-3 border-t border-line pt-3">
            {user ? (
              <div className="space-y-2.5">
                <div className="rounded-xl bg-stone px-3.5 py-2.5">
                  <p className="text-sm font-medium text-ink">{user.name}</p>
                  <p className="text-xs text-ink-muted">{roleLabel(user.role)}</p>
                </div>
                <button type="button" onClick={handleSignOut} className="button-secondary w-full">
                  <LogOut className="h-4 w-4" />
                  Chiqish
                </button>
              </div>
            ) : (
              <div className="grid gap-2">
                <NavLink to="/auth" onClick={() => setOpen(false)} className="button-secondary w-full">
                  Kirish / Ro'yxatdan o'tish
                </NavLink>
                <NavLink to="/scan" onClick={() => setOpen(false)} className="button-primary w-full">
                  <ScanLine className="h-4 w-4" />
                  Skan qilish
                </NavLink>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </header>
  )
}
