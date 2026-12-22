import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  ChevronDown,
  CloudRain,
  Droplets,
  Leaf,
  MapPin,
  ShieldAlert,
  Thermometer,
  Wind,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  CROP_PROFILES,
  UZBEKISTAN_REGIONS,
  buildTodayTasks,
  getRegionByKey,
} from '../engine/agronomyEngine'
import { getFields } from '../services/offlineStore'
import { fetchWeatherForRegion } from '../services/weatherService'

const TONE_CLASSES = {
  danger:
    'border-[#EAC9C9] bg-[#FBEFEF] text-[#A62C2B] dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-200',
  warning:
    'border-[#EED8AE] bg-[#FDF6E9] text-[#9A6012] dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-200',
  success:
    'border-[#C7E3D7] bg-[#EBF5F0] text-[#1E6B52] dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-200',
  accent: 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-accent',
}

export function HomePage() {
  const MotionSection = motion.section
  const MotionDiv = motion.div
  const { user } = useAuth()
  const [regionKey, setRegionKey] = useState(
    () => window.localStorage.getItem('agro_region') || 'toshkent',
  )
  const [cropKey, setCropKey] = useState(
    () => window.localStorage.getItem('agro_active_crop') || 'tomato',
  )
  const [stage, setStage] = useState('gullash')
  const [daysSinceTreatment, setDaysSinceTreatment] = useState(9)
  const [weather, setWeather] = useState(null)
  const [loadingWeather, setLoadingWeather] = useState(true)
  const [riskExpanded, setRiskExpanded] = useState(false)
  const [openTaskId, setOpenTaskId] = useState('')
  const [completedIds, setCompletedIds] = useState([])

  useEffect(() => {
    window.localStorage.setItem('agro_region', regionKey)
    let active = true

    fetchWeatherForRegion(regionKey)
      .then((data) => {
        if (active) {
          setWeather(data)
        }
      })
      .finally(() => {
        if (active) {
          setLoadingWeather(false)
        }
      })

    return () => {
      active = false
    }
  }, [regionKey])

  useEffect(() => {
    window.localStorage.setItem('agro_active_crop', cropKey)
  }, [cropKey])

  useEffect(() => {
    getFields().then((fields) => {
      if (fields?.[0]) {
        setStage(fields[0].stage || 'gullash')
        setDaysSinceTreatment(Number(fields[0].lastTreatmentDays ?? 9))
      }
    })
  }, [])

  const region = getRegionByKey(regionKey)

  const plan = useMemo(
    () =>
      buildTodayTasks({
        weatherCurrent: weather?.current,
        forecast: weather?.forecast,
        cropKey,
        stage,
        daysSinceTreatment,
        lat: region.lat,
      }),
    [cropKey, daysSinceTreatment, region.lat, stage, weather],
  )

  if (user?.role === 'admin') {
    return <Navigate to="/dashboard" replace />
  }

  function toggleTaskDone(id) {
    setCompletedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    )
  }

  const riskTone = TONE_CLASSES[plan.risk.tone] || TONE_CLASSES.accent

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* 1. Compact Liquid Glass Weather + Quick Context */}
      <MotionSection
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
        className="card p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
              <MapPin className="h-3.5 w-3.5 text-accent" />
              <select
                value={regionKey}
                onChange={(event) => setRegionKey(event.target.value)}
                aria-label="Hududni tanlash"
                className="bg-transparent font-semibold text-ink outline-none"
              >
                {UZBEKISTAN_REGIONS.map((item) => (
                  <option key={item.key} value={item.key} className="bg-white text-slate-900">
                    {item.name}
                  </option>
                ))}
              </select>
              <span>·</span>
              <select
                value={cropKey}
                onChange={(event) => setCropKey(event.target.value)}
                aria-label="Ekin turini tanlash"
                className="bg-transparent font-medium text-accent outline-none"
              >
                {Object.values(CROP_PROFILES).map((item) => (
                  <option key={item.key} value={item.key} className="bg-white text-slate-900">
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-baseline gap-3 pt-1">
              <span className="font-display text-4xl font-bold tabular-nums text-ink sm:text-5xl">
                {loadingWeather ? '—' : `${weather?.current?.temp ?? 22}°`}
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">
                  {weather?.current?.condition || 'Ochiq havo'}
                </p>
                <p className="text-xs text-ink-muted">
                  {weather?.source === 'open-meteo'
                    ? 'Jonli ob-havo'
                    : weather?.source === 'cached'
                      ? 'Keshdan yuklandi (offline)'
                      : 'Mahalliy hisob'}
                </p>
              </div>
            </div>
          </div>

          <Link to={user ? '/scan' : '/auth'} className="button-accent w-full sm:w-auto">
            <Camera className="h-4 w-4" />
            Bargni tekshirish
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2.5 border-t border-line pt-4">
          <div className="card-muted flex items-center gap-2 px-3 py-2.5">
            <Droplets className="h-4 w-4 shrink-0 text-accent" />
            <div>
              <p className="text-[10px] text-ink-muted">Namlik</p>
              <p className="text-xs font-semibold tabular-nums text-ink">
                {weather?.current?.humidity ?? 55}%
              </p>
            </div>
          </div>
          <div className="card-muted flex items-center gap-2 px-3 py-2.5">
            <CloudRain className="h-4 w-4 shrink-0 text-accent" />
            <div>
              <p className="text-[10px] text-ink-muted">Yomg'ir</p>
              <p className="text-xs font-semibold tabular-nums text-ink">
                {weather?.current?.rainProb ?? 15}%
              </p>
            </div>
          </div>
          <div className="card-muted flex items-center gap-2 px-3 py-2.5">
            <Wind className="h-4 w-4 shrink-0 text-accent" />
            <div>
              <p className="text-[10px] text-ink-muted">Shamol</p>
              <p className="text-xs font-semibold tabular-nums text-ink">
                {weather?.current?.windSpeed ?? 2.5} m/s
              </p>
            </div>
          </div>
        </div>
      </MotionSection>

      {/* 2. Single Main Risk Alert (Progressive Disclosure) */}
      <MotionSection
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.05 }}
        className="card overflow-hidden"
      >
        <button
          type="button"
          onClick={() => setRiskExpanded((prev) => !prev)}
          className="flex w-full items-start justify-between gap-3 p-5 text-left"
        >
          <div className="flex items-start gap-3">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${riskTone}`}>
              {plan.risk.score >= 70 ? (
                <ShieldAlert className="h-5 w-5" />
              ) : plan.risk.score >= 45 ? (
                <AlertTriangle className="h-5 w-5" />
              ) : (
                <CheckCircle2 className="h-5 w-5" />
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="label-eyebrow">Asosiy ogohlantirish</span>
                <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold tabular-nums ${riskTone}`}>
                  {plan.risk.score}/100 · {plan.risk.level}
                </span>
              </div>
              <h2 className="mt-1 font-display text-base font-bold text-ink sm:text-lg">
                {plan.risk.headline}
              </h2>
              <p className="mt-1 text-xs leading-5 text-ink-secondary">
                {plan.risk.recommendation}
              </p>
            </div>
          </div>
          <ChevronDown
            className={`mt-1 h-4 w-4 shrink-0 text-ink-muted transition-transform ${
              riskExpanded ? 'rotate-180' : ''
            }`}
          />
        </button>

        <AnimatePresence>
          {riskExpanded ? (
            <MotionDiv
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="overflow-hidden border-t border-line"
            >
              <div className="space-y-3 p-5 pt-4">
                <div className="flex items-center justify-between text-xs text-ink-secondary">
                  <span className="inline-flex items-center gap-1.5">
                    <Thermometer className="h-3.5 w-3.5 text-accent" />
                    Shudring nuqtasi: <strong className="text-ink">{plan.risk.dewPoint}°C</strong>
                  </span>
                  <span>
                    ET₀: <strong className="text-ink">{plan.irrigation.et0} mm</strong> · ET꜀:{' '}
                    <strong className="text-ink">{plan.irrigation.etc} mm</strong>
                  </span>
                </div>

                <div className="space-y-2">
                  {plan.risk.factors.map((factor) => (
                    <div key={factor.label} className="space-y-1">
                      <div className="flex justify-between text-[11px] text-ink-secondary">
                        <span>{factor.label}</span>
                        <span className="tabular-nums font-medium text-ink">
                          {factor.value}/{factor.max}
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-stone">
                        <div
                          className="h-full rounded-full bg-accent transition-all duration-300"
                          style={{ width: `${Math.min(100, (factor.value / factor.max) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </MotionDiv>
          ) : null}
        </AnimatePresence>
      </MotionSection>

      {/* 3. Bugungi 3 ta vazifa (Actionable Cards) */}
      <MotionSection
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, delay: 0.1 }}
        className="space-y-3"
      >
        <div className="flex items-center justify-between px-1">
          <h2 className="font-display text-base font-bold text-ink">Bugungi 3 ta vazifa</h2>
          <Link to="/calendar" className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline">
            7 kunlik reja
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {plan.tasks.map((task) => {
            const done = completedIds.includes(task.id)
            const expanded = openTaskId === task.id
            const badgeTone = TONE_CLASSES[task.tone] || TONE_CLASSES.accent

            return (
              <article
                key={task.id}
                className={`card overflow-hidden transition ${done ? 'opacity-65' : ''}`}
              >
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className="label-eyebrow">{task.category}</span>
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold tabular-nums ${badgeTone}`}>
                      {task.badge}
                    </span>
                  </div>

                  <h3 className={`mt-2 font-display text-base font-bold text-ink ${done ? 'line-through' : ''}`}>
                    {task.title}
                  </h3>
                  <p className="mt-1 text-xs text-ink-secondary">{task.subtitle}</p>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
                    <button
                      type="button"
                      onClick={() => toggleTaskDone(task.id)}
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold transition ${
                        done ? 'text-[#1E6B52] dark:text-emerald-300' : 'text-ink-secondary hover:text-ink'
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {done ? 'Bajarildi' : 'Belgilash'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setOpenTaskId(expanded ? '' : task.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                    >
                      Batafsil
                      <ChevronDown className={`h-3.5 w-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                </div>

                <AnimatePresence>
                  {expanded ? (
                    <MotionDiv
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden border-t border-line bg-stone"
                    >
                      <p className="p-4 text-xs leading-5 text-ink-secondary">{task.detail}</p>
                    </MotionDiv>
                  ) : null}
                </AnimatePresence>
              </article>
            )
          })}
        </div>
      </MotionSection>

      {/* 4. Quick Shortcut Cards */}
      <section className="grid gap-3 sm:grid-cols-2">
        <Link to="/fields" className="card flex items-center justify-between p-4 transition hover:border-line-strong">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-sm font-semibold text-ink">Dalalarim & Hisob</p>
              <p className="text-xs text-ink-muted">Xarajat, hosil va sof foyda</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-ink-muted" />
        </Link>

        <Link to={user ? '/scan' : '/auth'} className="card flex items-center justify-between p-4 transition hover:border-line-strong">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Camera className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-sm font-semibold text-ink">AI Diagnostika</p>
              <p className="text-xs text-ink-muted">Kasallik → Sabab → Aniq doza</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-ink-muted" />
        </Link>
      </section>
    </div>
  )
}
