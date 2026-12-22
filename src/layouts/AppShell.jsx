import { ArrowLeft, Moon, Sun, UserRound, Wifi, WifiOff } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { MobileTabBar } from '../components/MobileTabBar'
import { Navbar } from '../components/Navbar'
import { isNativeApp } from '../services/runtime'

export function AppShell() {
  const { user } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine)
  const location = useLocation()
  const navigate = useNavigate()
  const showNativeShell = isNativeApp && user?.role !== 'admin'
  const isRoot = location.pathname === '/'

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

  const pageTitleMap = {
    '/': 'Bugun',
    '/calendar': 'Aqlli Kalendar',
    '/fields': 'Dalalarim',
    '/auth': 'Kirish',
    '/scan': 'AI Diagnostika',
    '/history': 'Tarix',
    '/account': 'Profil',
  }

  const pageTitle = location.pathname.startsWith('/results/')
    ? 'Tahlil natijasi'
    : (pageTitleMap[location.pathname] ?? 'Agro Yordam')

  return (
    <div className="safe-x flex min-h-screen flex-col text-ink">
      {showNativeShell ? (
        <header className="glass-bar safe-top sticky top-0 z-30 border-b px-4 py-3">
          <div className="mx-auto flex max-w-md items-center justify-between gap-2">
            {isRoot ? (
              <span
                className={`inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-stone px-2.5 text-[11px] font-medium ${
                  online ? 'text-[#1E6B52] dark:text-emerald-300' : 'text-[#9A6012] dark:text-amber-300'
                }`}
              >
                {online ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
                {online ? 'Online' : 'Offline'}
              </span>
            ) : (
              <button
                type="button"
                onClick={() => navigate(-1)}
                aria-label="Orqaga"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-stone text-ink"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}

            <p className="truncate font-display text-sm font-bold text-ink">{pageTitle}</p>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDark ? 'Yorug‘ mavzu' : 'Tungi mavzu'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-stone text-ink"
              >
                {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
              <Link
                to={user ? '/account' : '/auth'}
                aria-label="Profil"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-stone text-accent"
              >
                <UserRound className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </header>
      ) : (
        <Navbar />
      )}

      <main
        className={`mx-auto w-full flex-1 px-4 py-5 sm:px-6 sm:py-7 lg:px-8 ${
          showNativeShell ? 'max-w-md pb-28' : 'max-w-6xl pb-24 md:pb-10'
        }`}
      >
        <Outlet />
      </main>

      {showNativeShell ? (
        <MobileTabBar />
      ) : (
        <>
          <div className="md:hidden">
            <MobileTabBar />
          </div>
          <footer className="safe-bottom hidden border-t border-line px-4 py-5 sm:px-6 md:block lg:px-8">
            <div className="mx-auto flex max-w-6xl flex-col gap-2 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
              <p>Agro Yordam — Progressive Disclosure & Liquid Glass agronomi tizimi.</p>
              <a
                href="https://t.me/Perfektum_1997"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-accent hover:underline"
              >
                @Perfektum_1997
              </a>
            </div>
          </footer>
        </>
      )}
    </div>
  )
}
