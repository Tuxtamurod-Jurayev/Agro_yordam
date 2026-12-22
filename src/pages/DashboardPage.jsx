import {
  Activity,
  BarChart3,
  Database,
  LoaderCircle,
  RefreshCcw,
  ShieldCheck,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getHealth } from '../services/apiService'
import { platformService } from '../services/platformService'
import { formatDateTime } from '../utils/format'

const tooltipStyle = {
  background: 'var(--surface-solid)',
  border: '1px solid var(--border)',
  borderRadius: 12,
  color: 'var(--text)',
  boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
  fontSize: 12,
}

export function DashboardPage() {
  const { session } = useAuth()
  const [analytics, setAnalytics] = useState(null)
  const [health, setHealth] = useState(null)
  const [error, setError] = useState('')
  const [refreshing, setRefreshing] = useState(false)

  const loadAnalytics = useCallback(async () => {
    if (!session) {
      return
    }

    try {
      setRefreshing(true)
      setError('')
      const [nextAnalytics, nextHealth] = await Promise.all([
        platformService.getAnalytics(session),
        getHealth().catch(() => null),
      ])
      setAnalytics(nextAnalytics)
      setHealth(nextHealth)
    } catch (loadError) {
      setError(loadError.message)
    } finally {
      setRefreshing(false)
    }
  }, [session])

  useEffect(() => {
    loadAnalytics()
  }, [loadAnalytics])

  if (!analytics && !error) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="card flex items-center gap-3 px-5 py-3.5 text-sm text-ink-secondary">
          <LoaderCircle className="h-4 w-4 animate-spin text-accent" />
          Dashboard yuklanmoqda...
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="card p-6 sm:p-8">
        <h1 className="font-display text-2xl font-bold text-ink">Dashboard</h1>
        <div className="alert-error mt-4">{error}</div>
        <button type="button" onClick={loadAnalytics} className="button-secondary mt-4">
          <RefreshCcw className="h-4 w-4" />
          Qayta urinish
        </button>
      </div>
    )
  }

  const cards = [
    { label: 'Jami scan', value: analytics.totals.totalScans, icon: Activity },
    { label: "O'rtacha ishonch", value: `${analytics.totals.avgConfidence}%`, icon: ShieldCheck },
    { label: 'Faol user (30k)', value: analytics.totals.activeUsers, icon: Users },
    { label: 'Adminlar', value: analytics.roleBreakdown?.admins ?? 0, icon: UserCheck },
    { label: 'Nofaol user', value: analytics.statusBreakdown?.inactive ?? 0, icon: UserX },
  ]

  return (
    <div className="space-y-6">
      <section className="card flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <p className="label-eyebrow">Admin panel</p>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Monitoring dashboard
          </h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={loadAnalytics} disabled={refreshing} className="button-secondary">
            {refreshing ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <RefreshCcw className="h-4 w-4" />}
            Yangilash
          </button>
          <Link to="/admin/users" className="button-accent">
            <Users className="h-4 w-4" />
            Userlarni boshqarish
          </Link>
        </div>
      </section>

      {health ? (
        <section className="card flex flex-wrap items-center gap-3 px-5 py-3.5 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
            <Database className="h-3.5 w-3.5 text-accent" />
            Tizim holati:
          </span>
          <span
            className={`rounded-full border px-2.5 py-1 font-medium ${
              health.database === 'supabase-postgres'
                ? 'border-[#C7E3D7] bg-[#EBF5F0] text-[#1E6B52]'
                : 'border-[#EED8AE] bg-[#FDF6E9] text-[#9A6012]'
            }`}
          >
            DB: {health.database === 'supabase-postgres' ? 'Supabase Postgres' : 'pg-mem fallback'}
          </span>
          <span
            className={`rounded-full border px-2.5 py-1 font-medium ${
              health.providers?.plantnet
                ? 'border-[#C7E3D7] bg-[#EBF5F0] text-[#1E6B52]'
                : 'border-[#EED8AE] bg-[#FDF6E9] text-[#9A6012]'
            }`}
          >
            PlantNet: {health.providers?.plantnet ? 'Faol' : 'Sozlanmagan'}
          </span>
          <span
            className={`rounded-full border px-2.5 py-1 font-medium ${
              health.providers?.openai
                ? 'border-[#C7E3D7] bg-[#EBF5F0] text-[#1E6B52]'
                : 'border-[#EED8AE] bg-[#FDF6E9] text-[#9A6012]'
            }`}
          >
            OpenAI: {health.providers?.openai ? health.openaiModel || 'Faol' : 'Sozlanmagan'}
          </span>
        </section>
      ) : null}

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {cards.map((item) => {
          const Icon = item.icon
          return (
            <div key={item.label} className="card p-5">
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-medium text-ink-muted">{item.label}</p>
                <Icon className="h-4 w-4 text-accent" />
              </div>
              <p className="mt-3 font-display text-3xl font-bold tabular-nums text-ink">{item.value}</p>
            </div>
          )
        })}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="card p-6">
          <div className="mb-5 flex items-center gap-2">
            <Activity className="h-4 w-4 text-accent" />
            <h2 className="font-display text-base font-semibold text-ink">Haftalik dinamika</h2>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics.dailyScans}>
                <defs>
                  <linearGradient id="scanGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0F4C5C" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#0F4C5C" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#E4E4DF" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" stroke="#71717A" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#71717A" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="scans"
                  stroke="#0F4C5C"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#scanGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <div className="mb-5 flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-accent" />
            <h2 className="font-display text-base font-semibold text-ink">Kasallik taqsimoti</h2>
          </div>
          {analytics.topDiseases.length ? (
            <>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.topDiseases}
                      dataKey="count"
                      nameKey="name"
                      innerRadius={56}
                      outerRadius={86}
                      paddingAngle={2}
                    >
                      {analytics.topDiseases.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-3 space-y-2">
                {analytics.topDiseases.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between rounded-xl border border-line bg-paper px-3.5 py-2 text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="font-medium text-ink">{item.name}</span>
                    </div>
                    <span className="tabular-nums text-ink-muted">{item.count} ta</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-dashed border-line-strong px-4 py-10 text-center text-xs text-ink-muted">
              Hozircha tahlil ma'lumotlari yetarli emas.
            </div>
          )}
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="card p-6">
          <div className="mb-4 flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-accent" />
            <h2 className="font-display text-base font-semibold text-ink">Tezkor xulosa</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-line bg-paper p-4">
              <p className="text-xs text-ink-muted">Eng faol user</p>
              <p className="mt-1.5 font-display text-lg font-semibold text-ink">
                {analytics.topUser?.name ?? '-'}
              </p>
              <p className="mt-1 text-xs text-ink-secondary">
                {analytics.topUser ? `${analytics.topUser.scans} ta scan` : "Ma'lumot yo'q"}
              </p>
            </div>
            <div className="rounded-xl border border-line bg-paper p-4">
              <p className="text-xs text-ink-muted">Faol userlar</p>
              <p className="mt-1.5 font-display text-lg font-semibold tabular-nums text-ink">
                {analytics.statusBreakdown?.active ?? 0}
              </p>
              <p className="mt-1 text-xs text-ink-secondary">
                {analytics.roleBreakdown?.users ?? 0} user, {analytics.roleBreakdown?.admins ?? 0} admin
              </p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="mb-4 flex items-center gap-2">
            <Users className="h-4 w-4 text-accent" />
            <h2 className="font-display text-base font-semibold text-ink">Yangi userlar</h2>
          </div>
          <div className="divide-y divide-line">
            {(analytics.recentUsers ?? []).length ? (
              analytics.recentUsers.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                  <div>
                    <p className="text-sm font-medium text-ink">{item.name}</p>
                    <p className="text-xs uppercase tracking-wider text-ink-muted">{item.role}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-ink-secondary">{formatDateTime(item.createdAt)}</p>
                    <p className="text-[11px] text-ink-muted">
                      {item.lastLoginAt ? `Kirish: ${formatDateTime(item.lastLoginAt)}` : 'Hali kirmagan'}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="py-6 text-center text-xs text-ink-muted">Hozircha yangi userlar yo'q.</p>
            )}
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <div className="card p-6">
          <div className="mb-5 flex items-center gap-2">
            <Users className="h-4 w-4 text-accent" />
            <h2 className="font-display text-base font-semibold text-ink">User faolligi</h2>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.userActivity}>
                <CartesianGrid stroke="#E4E4DF" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" stroke="#71717A" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#71717A" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="scans" radius={[8, 8, 0, 0]} fill="#B4532A" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <div className="mb-4 flex items-center gap-2">
            <Activity className="h-4 w-4 text-accent" />
            <h2 className="font-display text-base font-semibold text-ink">So'nggi natijalar</h2>
          </div>
          <div className="space-y-2.5">
            {analytics.recentScans.length ? (
              analytics.recentScans.map((scan) => (
                <div
                  key={scan.id}
                  className="flex items-center gap-3.5 rounded-xl border border-line bg-paper p-2.5"
                >
                  <img
                    src={scan.imageSrc}
                    alt={scan.diseaseName}
                    className="h-12 w-12 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">{scan.diseaseName}</p>
                    <p className="text-xs text-ink-muted">
                      {scan.userName} · {formatDateTime(scan.createdAt)}
                    </p>
                  </div>
                  <span className="badge-accent tabular-nums">{scan.confidence}%</span>
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-dashed border-line-strong px-4 py-10 text-center text-xs text-ink-muted">
                Hozircha so'nggi natijalar yo'q.
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
