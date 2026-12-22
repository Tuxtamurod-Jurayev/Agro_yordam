import {
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  ScanLine,
  Sprout,
  Sun,
  UserRound,
  Users,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { isNativeApp } from '../services/runtime'
import { roleLabel } from '../utils/format'

export function Navbar() {
  const [open, setOpen] = useState(false)
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine)
  const { user, signOut } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const isAdmin = user?.role === 'admin'
  const showAdminNavigation = isAdmin && !isNativeApp
  const brandTarget = showAdminNavigation ? '/dashboard' : '/'

  useEffect(() => {
    const onOnline = () => setOnline(true)
    const onOffline = () => setOnline(false)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  const navLinks = showAdminNavigation
    ? [
        { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/', label: 'Bugun', icon: Sprout },
        { to: '/calendar', label: 'Kalendar', icon: Sprout },
        { to: '/admin/users', label: 'Userlar', icon: Users },
        { to: '/history', label: 'Tarix', icon: ScanLine },
      ]
    : [
        { to: '/', label: 'Bugun', icon: Sprout },
        { to: '/calendar', label: 'Kalendar', icon: Sprout },
        { to: '/fields', label: 'Dalalarim', icon: Sprout },
        { to: '/history', label: 'Tarix', icon: ScanLine },
      ]

  async function handleSignOut() {
    await signOut()
    setOpen(false)
    navigate('/')
  }

  return (
    <header className="glass-bar safe-top sticky top-0 z-30 border-b">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <NavLink to={brandTarget} className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-white shadow-sm">
            <Sprout className="h-4 w-4" />
          </div>
          <div className="leading-tight">
            <p className="font-display text-sm font-bold tracking-tight text-ink">Agro Yordam</p>
            <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">
              Liquid Smart Agro
            </p>
          </div>
        </NavLink>

        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Yorug‘ mavzu' : 'Tungi mavzu'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface text-ink"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setOpen((current) => !current)}
            aria-label={open ? 'Menyuni yopish' : 'Menyuni ochish'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface text-ink"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <nav className="flex items-center gap-1 rounded-2xl border border-line bg-stone p-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-1.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-surface text-ink shadow-sm'
                      : 'text-ink-secondary hover:text-ink'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <NavLink to="/scan" className="button-accent py-2 text-xs">
            <ScanLine className="h-3.5 w-3.5" />
            AI Scan
          </NavLink>

          <span
            className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border border-line bg-stone ${
              online ? 'text-[#1E6B52] dark:text-emerald-300' : 'text-[#A62C2B] dark:text-rose-300'
            }`}
            title={online ? 'Online' : 'Offline rejim'}
          >
            {online ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
          </span>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Yorug‘ mavzu' : 'Tungi mavzu'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-line bg-stone text-ink transition hover:border-line-strong"
          >
            {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <NavLink
                to="/account"
                className="flex items-center gap-2 rounded-xl border border-line bg-stone px-3 py-1.5 text-xs transition hover:border-line-strong"
              >
                <UserRound className="h-3.5 w-3.5 text-accent" />
                <span className="max-w-[110px] truncate font-medium text-ink">{user.name}</span>
              </NavLink>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-line bg-stone text-ink-secondary transition hover:text-[#A62C2B]"
                title="Chiqish"
                aria-label="Chiqish"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <NavLink to="/auth" className="button-secondary py-2 text-xs">
              Kirish
            </NavLink>
          )}
        </div>
      </div>

      {open ? (
        <div className="border-t border-line px-4 pb-4 pt-3 md:hidden">
          <nav className="grid gap-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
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
            <NavLink
              to="/scan"
              onClick={() => setOpen(false)}
              className="mt-1 button-accent w-full"
            >
              <ScanLine className="h-4 w-4" />
              AI Diagnostika
            </NavLink>
          </nav>

          <div className="mt-3 border-t border-line pt-3">
            {user ? (
              <div className="space-y-2">
                <NavLink
                  to="/account"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between rounded-xl bg-stone px-3.5 py-2.5"
                >
                  <div>
                    <p className="text-sm font-medium text-ink">{user.name}</p>
                    <p className="text-xs text-ink-muted">{roleLabel(user.role)}</p>
                  </div>
                  <UserRound className="h-4 w-4 text-accent" />
                </NavLink>
                <button type="button" onClick={handleSignOut} className="button-secondary w-full">
                  <LogOut className="h-4 w-4" />
                  Chiqish
                </button>
              </div>
            ) : (
              <NavLink to="/auth" onClick={() => setOpen(false)} className="button-secondary w-full">
                Kirish / Ro'yxatdan o'tish
              </NavLink>
            )}
          </div>
        </div>
      ) : null}
    </header>
  )
}
