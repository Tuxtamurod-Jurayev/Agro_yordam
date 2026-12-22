import { motion } from 'framer-motion'
import { CalendarDays, CloudRain, Droplets, FlaskConical, ShieldAlert } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import {
  CROP_PROFILES,
  GROWTH_STAGES,
  buildSmartCalendar,
  getRegionByKey,
} from '../engine/agronomyEngine'
import { fetchWeatherForRegion } from '../services/weatherService'

const EVENT_TONES = {
  accent: 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-accent',
  warning:
    'border-[#EED8AE] bg-[#FDF6E9] text-[#9A6012] dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-200',
  danger:
    'border-[#EAC9C9] bg-[#FBEFEF] text-[#A62C2B] dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-200',
  success:
    'border-[#C7E3D7] bg-[#EBF5F0] text-[#1E6B52] dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-200',
}

function eventIcon(type) {
  if (type === 'delay') return CloudRain
  if (type === 'spray') return ShieldAlert
  if (type === 'fertilizer') return FlaskConical
  return Droplets
}

export function CalendarPage() {
  const MotionArticle = motion.article
  const [regionKey] = useState(() => window.localStorage.getItem('agro_region') || 'toshkent')
  const [cropKey, setCropKey] = useState(
    () => window.localStorage.getItem('agro_active_crop') || 'tomato',
  )
  const [stage, setStage] = useState('gullash')
  const [weather, setWeather] = useState(null)

  useEffect(() => {
    window.localStorage.setItem('agro_active_crop', cropKey)
  }, [cropKey])

  useEffect(() => {
    let active = true
    fetchWeatherForRegion(regionKey).then((data) => {
      if (active) {
        setWeather(data)
      }
    })
    return () => {
      active = false
    }
  }, [regionKey])

  const region = getRegionByKey(regionKey)
  const days = useMemo(
    () =>
      buildSmartCalendar({
        forecast: weather?.forecast || [],
        cropKey,
        stage,
        lat: region.lat,
      }),
    [cropKey, region.lat, stage, weather],
  )

  return (
    <div className="space-y-4 sm:space-y-5">
      <section className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="label-eyebrow">Aqlli Kalendar</p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink">
              Dinamik 7 kunlik reja
            </h1>
            <p className="mt-1 text-xs leading-5 text-ink-secondary">
              Yomg'ir ehtimoli 60% dan oshsa, sug'orish avtomatik keyingi kunga suriladi ({region.name}).
            </p>
          </div>
          <span className="badge-accent">
            <CalendarDays className="h-3.5 w-3.5" />
            ET꜀ = ET₀ × K꜀
          </span>
        </div>

        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          <select
            className="input-field"
            value={cropKey}
            onChange={(event) => setCropKey(event.target.value)}
            aria-label="Ekin turi"
          >
            {Object.values(CROP_PROFILES).map((item) => (
              <option key={item.key} value={item.key} className="bg-white text-slate-900">
                {item.name}
              </option>
            ))}
          </select>
          <select
            className="input-field"
            value={stage}
            onChange={(event) => setStage(event.target.value)}
            aria-label="O'sish bosqichi"
          >
            {GROWTH_STAGES.map((item) => (
              <option key={item.key} value={item.key} className="bg-white text-slate-900">
                Bosqich: {item.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      <section className="space-y-3">
        {days.length ? (
          days.map((day, index) => (
            <MotionArticle
              key={day.date}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: index * 0.03 }}
              className="card p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="card-muted flex h-11 w-14 flex-col items-center justify-center leading-tight">
                    <span className="text-[11px] font-bold text-ink">{day.label}</span>
                    <span className="text-[10px] tabular-nums text-ink-muted">{day.shortDate}</span>
                  </div>
                  <div>
                    <p className="font-display text-sm font-bold tabular-nums text-ink">
                      {day.tempMax}° / {day.tempMin}°
                    </p>
                    <p className="text-xs text-ink-muted">
                      Namlik {day.humidity}% · Yomg'ir {day.rainProb}%
                    </p>
                  </div>
                </div>

                <span className="badge tabular-nums">
                  Xavf {day.risk.score}/100
                </span>
              </div>

              {day.events.length ? (
                <div className="mt-3.5 grid gap-2 sm:grid-cols-2">
                  {day.events.map((ev) => {
                    const Icon = eventIcon(ev.type)
                    return (
                      <div
                        key={`${day.date}-${ev.title}`}
                        className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 ${EVENT_TONES[ev.tone] || EVENT_TONES.accent}`}
                      >
                        <Icon className="mt-0.5 h-4 w-4 shrink-0" />
                        <div>
                          <p className="text-xs font-semibold">{ev.title}</p>
                          <p className="text-[11px] opacity-85">{ev.note}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <p className="mt-3 text-xs text-ink-muted">
                  Tinch kun — oddiy kuzatuv yetarli.
                </p>
              )}
            </MotionArticle>
          ))
        ) : (
          <div className="card p-8 text-center text-sm text-ink-muted">
            7 kunlik prognoz yuklanmoqda...
          </div>
        )}
      </section>
    </div>
  )
}
