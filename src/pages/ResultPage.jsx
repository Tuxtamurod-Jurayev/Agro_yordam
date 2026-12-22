import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Beaker,
  Droplets,
  Leaf,
  LoaderCircle,
  ShieldPlus,
  SprayCan,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { platformService } from '../services/platformService'
import { isNativeApp } from '../services/runtime'
import { formatDateTime, severityBadgeClass } from '../utils/format'

export function ResultPage() {
  const [scan, setScan] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const MotionSection = motion.section

  const { scanId } = useParams()
  const { session, user } = useAuth()
  const navigate = useNavigate()
  const compact = isNativeApp

  useEffect(() => {
    let active = true

    async function loadScan() {
      if (!session) {
        return
      }

      setLoading(true)
      setError('')

      try {
        const data = await platformService.getScanById(session, scanId)

        if (!active) {
          return
        }

        if (!data) {
          setError('Natija topilmadi.')
          return
        }

        if (user?.role !== 'admin' && data.userId !== user?.id) {
          setError("Bu natijani ko'rishga ruxsat yo'q.")
          return
        }

        setScan(data)
      } catch (loadError) {
        if (active) {
          setError(loadError.message || "Natijani yuklab bo'lmadi.")
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadScan()

    return () => {
      active = false
    }
  }, [scanId, session, user])

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="card flex items-center gap-3 px-5 py-3.5 text-sm text-ink-secondary">
          <LoaderCircle className="h-4 w-4 animate-spin text-accent" />
          Natija yuklanmoqda...
        </div>
      </div>
    )
  }

  if (error || !scan) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="card max-w-md space-y-4 p-8 text-center">
          <h1 className="font-display text-xl font-semibold text-ink">Natija mavjud emas</h1>
          <p className="text-sm text-ink-secondary">{error || 'So‘ralgan tahlil topilmadi.'}</p>
          <button type="button" onClick={() => navigate('/scan')} className="button-accent mx-auto">
            Yangi scan qilish
          </button>
        </div>
      </div>
    )
  }

  const disease = scan.disease
  const indicators = Array.isArray(scan.indicators) ? scan.indicators : []
  const aiLabel =
    scan.analysisSource === 'plantnet-cache'
      ? 'PlantNet (cache)'
      : scan.analysisSource === 'openai-cache'
        ? 'OpenAI (cache)'
        : scan.analysisSource === 'plantnet'
          ? 'PlantNet API'
          : scan.analysisSource === 'openai'
            ? 'OpenAI Vision'
            : 'Online AI'

  return (
    <div className={compact ? 'space-y-4' : 'grid gap-6 xl:grid-cols-[0.95fr_1.05fr] xl:items-start'}>
      <MotionSection
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="card p-5 sm:p-6"
      >
        <img
          src={scan.imageSrc}
          alt={scan.diseaseName}
          className="aspect-[4/3] w-full rounded-xl border border-line bg-stone object-cover"
        />

        <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="label-eyebrow">Aniqlangan natija</p>
              <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${severityBadgeClass(disease.severity)}`}>
                Xavf: {disease.severity}
              </span>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {scan.diseaseName}
            </h1>
            <p className="text-xs text-ink-muted">{formatDateTime(scan.createdAt)}</p>
          </div>
          <div className="rounded-xl border border-line bg-paper px-4 py-3 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">Ishonch</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-ink">{scan.confidence}%</p>
          </div>
        </div>

        <div className="mt-5 h-2 overflow-hidden rounded-full bg-stone">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${scan.confidence}%`,
              background: `linear-gradient(90deg, ${disease.palette[0]}, ${disease.palette[1]})`,
            }}
          />
        </div>

        <p className="mt-5 text-sm leading-6 text-ink-secondary">{scan.summary}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="badge-accent">Manba: {aiLabel}</span>
          {scan.modelUsed ? <span className="badge">Model: {scan.modelUsed}</span> : null}
        </div>

        {indicators.length ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {indicators.map((indicator) => (
              <span key={indicator} className="badge">
                {indicator}
              </span>
            ))}
          </div>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-2.5 border-t border-line pt-5">
          <Link to="/scan" className="button-accent flex-1 sm:flex-none">
            Yangi scan
          </Link>
          <Link to="/history" className="button-secondary flex-1 sm:flex-none">
            <ArrowLeft className="h-4 w-4" />
            Tarixga qaytish
          </Link>
        </div>
      </MotionSection>

      <div className="space-y-4">
        <section className="card p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-stone text-accent">
              <Leaf className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-ink">Sabab va tavsif</h2>
              <p className="mt-2 text-sm leading-6 text-ink-secondary">{disease.description}</p>
              <p className="mt-2 text-sm leading-6 text-ink-secondary">{disease.causes}</p>
            </div>
          </div>
        </section>

        <section className={`grid gap-4 ${compact ? '' : 'md:grid-cols-3'}`}>
          {[
            { icon: ShieldPlus, title: 'Davolash', value: disease.treatment },
            { icon: SprayCan, title: 'Pestitsid', value: disease.pesticide },
            { icon: Beaker, title: "O'g'it", value: disease.fertilizer },
          ].map((item) => {
            const Icon = item.icon
            return (
              <div key={item.title} className="card p-5">
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-stone text-accent">
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="font-display text-sm font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 text-xs leading-5 text-ink-secondary">{item.value}</p>
              </div>
            )
          })}
        </section>

        <section className="card p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-stone text-accent">
              <Droplets className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-ink">Sug'orish va profilaktika</h2>
              <p className="mt-2 text-sm leading-6 text-ink-secondary">{disease.irrigation}</p>
              <p className="mt-2 text-sm leading-6 text-ink-secondary">{disease.prevention}</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
