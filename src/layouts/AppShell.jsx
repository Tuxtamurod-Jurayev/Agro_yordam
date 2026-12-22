import { ArrowLeft, Sprout } from 'lucide-react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { MobileTabBar } from '../components/MobileTabBar'
import { Navbar } from '../components/Navbar'
import { isNativeApp } from '../services/runtime'

export function AppShell() {
  const { user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const showNativeShell = isNativeApp && user?.role !== 'admin'
  const isRoot = location.pathname === '/'

  const pageTitleMap = {
    '/': 'Agro Yordam',
    '/auth': 'Kirish',
    '/scan': 'Barg skani',
    '/history': 'Tarix',
    '/account': 'Profil',
  }

  const pageTitle = location.pathname.startsWith('/results/')
    ? 'Tahlil natijasi'
    : (pageTitleMap[location.pathname] ?? 'Agro Yordam')

  return (
    <div className="safe-x flex min-h-screen flex-col bg-paper text-ink">
      {showNativeShell ? (
        <header className="safe-top sticky top-0 z-30 border-b border-line bg-surface/95 px-4 py-3 backdrop-blur-md">
          <div className="mx-auto flex max-w-md items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => (isRoot ? navigate('/scan') : navigate(-1))}
              aria-label={isRoot ? 'Skan sahifasi' : 'Orqaga'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface text-ink transition hover:bg-stone"
            >
              {isRoot ? <Sprout className="h-4 w-4 text-accent" /> : <ArrowLeft className="h-4 w-4" />}
            </button>
            <div className="min-w-0 flex-1 text-center">
              <p className="truncate font-display text-sm font-semibold text-ink">{pageTitle}</p>
              <p className="truncate text-[10px] font-medium uppercase tracking-[0.16em] text-ink-muted">
                Agro Yordam
              </p>
            </div>
            <div className="h-9 w-9" />
          </div>
        </header>
      ) : (
        <Navbar />
      )}

      <main
        className={`mx-auto w-full flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 ${
          showNativeShell ? 'max-w-md pb-28' : 'max-w-7xl'
        }`}
      >
        <Outlet />
      </main>

      {showNativeShell ? (
        <MobileTabBar />
      ) : (
        <footer className="safe-bottom border-t border-line bg-surface px-4 py-5 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
            <p>Agro Yordam — o'simlik kasalliklarini AI yordamida aniqlash va monitoring tizimi.</p>
            <a
              href="https://t.me/Perfektum_1997"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-accent transition hover:underline"
            >
              Qo'llab-quvvatlash: @Perfektum_1997
            </a>
          </div>
        </footer>
      )}
    </div>
  )
}
