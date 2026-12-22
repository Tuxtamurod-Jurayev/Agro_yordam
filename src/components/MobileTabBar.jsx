import { House, LogIn, ScanLine, ScrollText, UserRound } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function MobileTabBar() {
  const { user } = useAuth()

  const navItems = user
    ? [
        { to: '/', label: 'Bosh', icon: House },
        { to: '/history', label: 'Tarix', icon: ScrollText },
        { to: '/scan', label: 'Scan', icon: ScanLine, primary: true },
        { to: '/account', label: 'Profil', icon: UserRound },
      ]
    : [
        { to: '/', label: 'Bosh', icon: House },
        { to: '/auth', label: 'Kirish', icon: LogIn, primary: true },
      ]

  return (
    <div className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 px-4 pb-3 pt-2 backdrop-blur-md">
      <nav className="mx-auto flex max-w-md items-center justify-around gap-1">
        {navItems.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex min-w-16 flex-col items-center gap-1 rounded-xl px-3 py-2 text-[11px] font-medium transition ${
                  item.primary
                    ? isActive
                      ? 'bg-accent text-white'
                      : 'bg-ink text-white'
                    : isActive
                      ? 'bg-stone text-ink'
                      : 'text-ink-muted hover:text-ink'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </NavLink>
          )
        })}
      </nav>
    </div>
  )
}
