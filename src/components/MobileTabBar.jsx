import { CalendarDays, Map, ScanLine, ScrollText, Sprout } from 'lucide-react'
import { NavLink } from 'react-router-dom'

export function MobileTabBar() {
  const leftItems = [
    { to: '/', label: 'Bugun', icon: Sprout, end: true },
    { to: '/calendar', label: 'Kalendar', icon: CalendarDays },
  ]

  const rightItems = [
    { to: '/fields', label: 'Dalalar', icon: Map },
    { to: '/history', label: 'Tarix', icon: ScrollText },
  ]

  function renderItem(item) {
    const Icon = item.icon
    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.end}
        className={({ isActive }) =>
          `flex flex-1 flex-col items-center gap-1 rounded-2xl py-2 text-[11px] font-medium transition ${
            isActive ? 'text-accent' : 'text-ink-muted hover:text-ink'
          }`
        }
      >
        <Icon className="h-4 w-4" />
        <span>{item.label}</span>
      </NavLink>
    )
  }

  return (
    <div className="safe-bottom fixed inset-x-0 bottom-0 z-40 px-4 pb-3 pt-1">
      <nav className="glass-bar mx-auto flex max-w-md items-center justify-between gap-1 rounded-[1.75rem] border px-2 py-1.5 shadow-float">
        {leftItems.map(renderItem)}

        <NavLink
          to="/scan"
          aria-label="AI Diagnostika"
          className="relative -mt-6 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-accent text-white shadow-float transition hover:bg-accent-hover active:scale-95"
        >
          <ScanLine className="h-6 w-6" />
        </NavLink>

        {rightItems.map(renderItem)}
      </nav>
    </div>
  )
}
