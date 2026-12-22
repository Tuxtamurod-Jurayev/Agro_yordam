import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  Beaker,
  ChevronDown,
  Droplets,
  Leaf,
  LoaderCircle,
  ShieldPlus,
  Sparkles,
  SprayCan,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { CROP_PROFILES } from '../engine/agronomyEngine'
import { applyBayesianContext } from '../engine/hybridDiagnostics'
import { platformService } from '../services/platformService'
import { isNativeApp } from '../services/runtime'
import { formatDateTime, severityBadgeClass } from '../utils/format'

export function ResultPage() {
  const [scan, setScan] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showDeepDetails, setShowDeepDetails] = useState(false)
  const [cropKey] = useState(() => window.localStorage.getItem('agro_active_crop') || 'tomato')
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

  const bayesian = useMemo(() => {
    if (!scan) return null
    const month = scan.createdAt ? new Date(scan.createdAt).getMonth() + 1 : new Date().getMonth() + 1
    return applyBayesianContext({
      primaryDiseaseKey: scan.diseaseKey,
      rawConfidence: scan.confidence,
      cropKey,
      month,
    })
  }, [cropKey, scan])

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
  const cropName = CROP_PROFILES[cropKey]?.name || 'Ekin'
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
    <div className={compact ? 'space-y-4' : 'grid gap-5 xl:grid-cols-[0.95fr_1.05fr] xl:items-start'}>
      <MotionSection
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="card p-5 sm:p-6"
      >
        <img
          src={scan.imageSrc}
          alt={scan.diseaseName}
          className="aspect-[4/3] w-full rounded-2xl border border-line bg-stone object-cover"
        />

        {/* Step 1: Kasallik */}
        <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="label-eyebrow">1. Kasallik</span>
              <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${severityBadgeClass(disease.severity)}`}>
                Xavf: {disease.severity}
              </span>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {scan.diseaseName}
            </h1>
            <p className="text-xs text-ink-muted">{formatDateTime(scan.createdAt)} · {cropName}</p>
          </div>
          <div className="card-muted px-4 py-2.5 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">Ishonch</p>
            <p className="mt-0.5 font-display text-2xl font-bold tabular-nums text-accent">{scan.confidence}%</p>
          </div>
        </div>

        <p className="mt-4 text-sm leading-6 text-ink-secondary">{scan.summary}</p>

        {/* Exact Dosage Highlight */}
        {bayesian?.dosage ? (
          <div className="alert-info mt-4 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
              <SprayCan className="h-3.5 w-3.5" />
              Aniq doza tavsiyasi
            </div>
            <p className="text-sm font-semibold text-ink">{bayesian.dosage.product}</p>
            <p className="text-xs text-ink-secondary">
              <strong>{bayesian.dosage.per10L}</strong> · {bayesian.dosage.perHa} · {bayesian.dosage.interval}
              {bayesian.dosage.waitingDays > 0 ? ` · Kutish: ${bayesian.dosage.waitingDays} kun` : ''}
            </p>
          </div>
        ) : null}

        <div className="mt-5 flex flex-wrap gap-2.5 border-t border-line pt-4">
          <Link to="/scan" className="button-accent flex-1 sm:flex-none">
            Yangi scan
          </Link>
          <Link to="/history" className="button-secondary flex-1 sm:flex-none">
            <ArrowLeft className="h-4 w-4" />
            Tarix
          </Link>
        </div>
      </MotionSection>

      <div className="space-y-4">
        {/* Step 2: Sabab */}
        <section className="card p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Leaf className="h-4 w-4" />
            </div>
            <div>
              <p className="label-eyebrow">2. Sabab</p>
              <h2 className="mt-1 font-display text-base font-bold text-ink">Nima uchun paydo bo'lgan</h2>
              <p className="mt-2 text-sm leading-6 text-ink-secondary">{disease.causes}</p>
            </div>
          </div>
        </section>

        {/* Step 3: Chora */}
        <section className="card p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <ShieldPlus className="h-4 w-4" />
            </div>
            <div>
              <p className="label-eyebrow">3. Chora</p>
              <h2 className="mt-1 font-display text-base font-bold text-ink">Bugun nima qilish kerak</h2>
              <p className="mt-2 text-sm leading-6 text-ink-secondary">{disease.treatment}</p>
            </div>
          </div>

          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            <div className="card-muted p-3.5">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink">
                <Beaker className="h-3.5 w-3.5 text-accent" />
                O'g'it
              </p>
              <p className="mt-1 text-xs leading-5 text-ink-secondary">{disease.fertilizer}</p>
            </div>
            <div className="card-muted p-3.5">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink">
                <Droplets className="h-3.5 w-3.5 text-accent" />
                Sug'orish
              </p>
              <p className="mt-1 text-xs leading-5 text-ink-secondary">{disease.irrigation}</p>
            </div>
          </div>
        </section>

        {/* Progressive Disclosure: Bayesian Top-3 + AI metadata */}
        <section className="card overflow-hidden">
          <button
            type="button"
            onClick={() => setShowDeepDetails((v) => !v)}
            className="flex w-full items-center justify-between gap-3 p-5 text-left"
          >
            <span className="inline-flex items-center gap-2 font-display text-sm font-bold text-ink">
              <Sparkles className="h-4 w-4 text-accent" />
              Batafsil: Bayesian tahlil (Top-3) va profilaktika
            </span>
            <ChevronDown className={`h-4 w-4 text-ink-muted transition-transform ${showDeepDetails ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {showDeepDetails ? (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="overflow-hidden border-t border-line"
              >
                <div className="space-y-4 p-5">
                  {bayesian?.topMatches ? (
                    <div className="space-y-2.5">
                      <p className="text-xs text-ink-muted">{bayesian.contextNote}</p>
                      {bayesian.topMatches.map((match) => (
                        <div key={match.key} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="font-medium text-ink">{match.name}</span>
                            <span className="tabular-nums font-semibold text-accent">{match.probability}%</span>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-stone">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{ width: `${match.probability}%`, backgroundColor: match.palette[0] }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : null}

                  <p className="text-xs leading-5 text-ink-secondary">
                    <strong className="text-ink">Profilaktika:</strong> {disease.prevention}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    <span className="badge-accent">Manba: {aiLabel}</span>
                    {scan.modelUsed ? <span className="badge">Model: {scan.modelUsed}</span> : null}
                    {indicators.map((ind) => (
                      <span key={ind} className="badge">{ind}</span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </section>
      </div>
    </div>
  )
}
