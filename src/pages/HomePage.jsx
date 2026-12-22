import { motion } from 'framer-motion'
import {
  ArrowRight,
  Camera,
  ChartNoAxesCombined,
  CheckCircle2,
  Leaf,
  Sprout,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { DISEASES } from '../data/diseases'
import { platformService } from '../services/platformService'
import { isNativeApp } from '../services/runtime'
import { severityBadgeClass } from '../utils/format'

const features = [
  {
    title: 'Tezkor barg tahlili',
    description: 'Kamera yoki galereyadan rasm yuklab, bir necha soniyada ehtimoliy tashxis oling.',
    icon: Camera,
  },
  {
    title: 'Amaliy agro-tavsiya',
    description: "Kasallik sababi, davolash, pestitsid, o'g'it va sug'orish rejasi aniq ko'rinishda.",
    icon: Leaf,
  },
  {
    title: 'Monitoring va tarix',
    description: "Barcha scan natijalari saqlanadi, admin panelda statistika va dinamika yuritiladi.",
    icon: ChartNoAxesCombined,
  },
]

const steps = [
  'Hisobga kiring yoki yangi akkaunt yarating',
  'Barg rasmini kamera yoki galereyadan yuklang',
  'AI natijasi va davolash rejasini oling',
  'Tarix va statistikani kuzatib boring',
]

export function HomePage() {
  const { session, user } = useAuth()
  const [analytics, setAnalytics] = useState(null)
  const MotionSection = motion.section

  useEffect(() => {
    if (!session) {
      return
    }
    platformService
      .getAnalytics(session)
      .then(setAnalytics)
      .catch(() => setAnalytics(null))
  }, [session])

  if (user?.role === 'admin') {
    return <Navigate to="/dashboard" replace />
  }

  if (isNativeApp) {
    return (
      <div className="space-y-4">
        <section className="card p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-white">
              <Sprout className="h-5 w-5" />
            </div>
            <div>
              <p className="label-eyebrow">Smart Diagnostics</p>
              <h1 className="font-display text-lg font-semibold text-ink">Barg kasalligini aniqlang</h1>
            </div>
          </div>

          <p className="mt-4 text-sm leading-6 text-ink-secondary">
            Barg rasmini yuboring — PlantNet va OpenAI asosidagi tizim ehtimoliy kasallik va parvarish
            tavsiyalarini ko'rsatadi.
          </p>

          <div className="mt-5 grid gap-2.5">
            <Link to={user ? '/scan' : '/auth'} className="button-accent w-full">
              <Camera className="h-4 w-4" />
              {user ? 'Scan boshlash' : 'Kirish va boshlash'}
            </Link>
            <Link to="/history" className="button-secondary w-full">
              Scan tarixi
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2.5 border-t border-line pt-4">
            {[
              { label: 'Scan', value: analytics?.totals?.totalScans ?? 0 },
              { label: 'Ishonch', value: `${analytics?.totals?.avgConfidence ?? 0}%` },
              { label: 'Kutubxona', value: DISEASES.length },
            ].map((item) => (
              <div key={item.label} className="rounded-xl bg-stone px-3 py-3 text-center">
                <p className="text-[11px] font-medium text-ink-muted">{item.label}</p>
                <p className="mt-1 font-display text-lg font-semibold tabular-nums text-ink">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="card divide-y divide-line overflow-hidden">
          {features.slice(0, 2).map((feature) => {
            const Icon = feature.icon
            return (
              <div key={feature.title} className="flex items-start gap-3.5 p-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-stone text-accent">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-display text-sm font-semibold text-ink">{feature.title}</h2>
                  <p className="mt-1 text-xs leading-5 text-ink-secondary">{feature.description}</p>
                </div>
              </div>
            )
          })}
        </section>

        <section className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-ink">Kasallik kutubxonasi</h2>
            <span className="badge">{DISEASES.length} tur</span>
          </div>
          <div className="mt-3.5 grid gap-2.5">
            {DISEASES.slice(0, 4).map((disease) => (
              <div key={disease.key} className="rounded-xl border border-line bg-paper p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: disease.palette[0] }} />
                    <h3 className="text-sm font-semibold text-ink">{disease.name}</h3>
                  </div>
                  <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${severityBadgeClass(disease.severity)}`}>
                    {disease.severity}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-5 text-ink-secondary">{disease.description}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="space-y-8 pb-6">
      <MotionSection
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="card p-7 sm:p-10"
      >
        <div className="grid gap-10 lg:grid-cols-[1.35fr_0.65fr] lg:items-center">
          <div className="space-y-6">
            <span className="badge-accent">
              <Sprout className="h-3.5 w-3.5" />
              O'simlik kasalliklari monitoringi
            </span>

            <div className="space-y-4">
              <h1 className="font-display text-3xl font-bold leading-[1.12] tracking-tight text-ink sm:text-5xl">
                Barg kasalliklarini aniq va sodda usulda aniqlang
              </h1>
              <p className="max-w-2xl text-base leading-7 text-ink-secondary">
                Agro Yordam barg rasmlarini AI orqali tahlil qiladi, davolash va parvarish rejalarini
                taqdim etadi hamda barcha natijalarni yagona monitoring panelida jamlaydi.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link to={user ? '/scan' : '/auth'} className="button-accent px-5 py-3">
                <Camera className="h-4 w-4" />
                {user ? 'Skan qilishni boshlash' : 'Kirish va boshlash'}
              </Link>
              <Link to="/history" className="button-secondary px-5 py-3">
                Scan tarixi
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-1">
            {[
              { label: 'Jami scanlar', value: analytics?.totals?.totalScans ?? 0, hint: 'Saqlangan tahlillar' },
              { label: "O'rtacha ishonch", value: `${analytics?.totals?.avgConfidence ?? 0}%`, hint: 'AI aniqlik darajasi' },
              { label: 'Kasallik bazasi', value: `${DISEASES.length} tur`, hint: 'Tavsiyalar bilan' },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-line bg-paper px-5 py-4">
                <p className="text-xs font-medium text-ink-muted">{item.label}</p>
                <p className="mt-1 font-display text-2xl font-bold tabular-nums text-ink">{item.value}</p>
                <p className="mt-0.5 text-xs text-ink-muted">{item.hint}</p>
              </div>
            ))}
          </div>
        </div>
      </MotionSection>

      <section className="grid gap-4 md:grid-cols-3">
        {features.map((feature, index) => {
          const Icon = feature.icon
          return (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.05 * index }}
              className="card p-6"
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-stone text-accent">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="font-display text-lg font-semibold text-ink">{feature.title}</h2>
              <p className="mt-2 text-sm leading-6 text-ink-secondary">{feature.description}</p>
            </motion.div>
          )
        })}
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="card p-6 sm:p-7">
          <p className="label-eyebrow">Jarayon</p>
          <h2 className="mt-2 font-display text-xl font-semibold text-ink">Qanday ishlaydi</h2>
          <div className="mt-5 divide-y divide-line">
            {steps.map((step, index) => (
              <div key={step} className="flex items-start gap-3.5 py-3.5 first:pt-0 last:pb-0">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-stone font-display text-xs font-semibold tabular-nums text-ink">
                  {index + 1}
                </span>
                <p className="pt-0.5 text-sm leading-6 text-ink-secondary">{step}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-center gap-2 rounded-xl border border-line bg-paper px-4 py-3 text-xs text-ink-secondary">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-accent" />
            PlantNet primary, OpenAI Vision secondary provider sifatida ishlaydi.
          </div>
        </div>

        <div className="card p-6 sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="label-eyebrow">Kutubxona</p>
              <h2 className="mt-2 font-display text-xl font-semibold text-ink">Aniqlanadigan kasalliklar</h2>
            </div>
            <span className="badge">{DISEASES.length} ta toifa</span>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {DISEASES.map((disease) => (
              <div key={disease.key} className="rounded-xl border border-line bg-paper p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: disease.palette[0] }} />
                    <h3 className="text-sm font-semibold text-ink">{disease.name}</h3>
                  </div>
                  <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${severityBadgeClass(disease.severity)}`}>
                    {disease.severity}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-5 text-ink-secondary">{disease.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
