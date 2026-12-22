import { motion } from 'framer-motion'
import {
  Activity,
  Bot,
  Database,
  LoaderCircle,
  RefreshCcw,
  ScanSearch,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CameraCapture } from '../components/CameraCapture'
import { useAuth } from '../context/AuthContext'
import { CROP_PROFILES } from '../engine/agronomyEngine'
import { analyzePlantImage } from '../services/aiService'
import { getHealth } from '../services/apiService'
import { platformService } from '../services/platformService'
import { isNativeApp } from '../services/runtime'
import { formatDateTime } from '../utils/format'

const MAX_BATCH_IMAGES = 5

function StatusPill({ label, ok, detail }) {
  return (
    <div
      className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${
        ok
          ? 'border-[#C7E3D7] bg-[#EBF5F0] text-[#1E6B52]'
          : 'border-[#EED8AE] bg-[#FDF6E9] text-[#9A6012]'
      }`}
    >
      <span className="inline-flex items-center gap-1.5 font-medium">
        <span className={`h-2 w-2 rounded-full ${ok ? 'bg-[#1E6B52]' : 'bg-[#9A6012]'}`} />
        {label}
      </span>
      <span className="truncate opacity-80">{detail}</span>
    </div>
  )
}

export function ScanPage() {
  const [images, setImages] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [recentScans, setRecentScans] = useState([])
  const [cropKey, setCropKey] = useState(() => window.localStorage.getItem('agro_active_crop') || 'tomato')
  const [health, setHealth] = useState(null)
  const [checkingHealth, setCheckingHealth] = useState(true)
  const [healthError, setHealthError] = useState('')
  const [progress, setProgress] = useState({ current: 0, total: 0 })
  const MotionSection = motion.section

  const { session } = useAuth()
  const navigate = useNavigate()
  const compact = isNativeApp

  const aiReady = Boolean(health?.aiReady ?? health?.configured)

  const loadHealth = useCallback(async () => {
    setCheckingHealth(true)
    setHealthError('')

    try {
      const nextHealth = await getHealth()
      setHealth(nextHealth)
    } catch (err) {
      setHealth(null)
      setHealthError(err.message || "Backend server bilan aloqa yo'q.")
    } finally {
      setCheckingHealth(false)
    }
  }, [])

  useEffect(() => {
    loadHealth()
  }, [loadHealth])

  useEffect(() => {
    async function loadRecentScans() {
      if (!session) {
        return
      }

      try {
        const scans = await platformService.getUserScans(session, { limit: 4 })
        setRecentScans(scans.slice(0, 4))
      } catch (loadError) {
        setError(loadError.message)
      }
    }

    loadRecentScans()
  }, [session])

  async function handleAnalyze() {
    if (!images.length) {
      setError('Avval barg rasmini tanlang yoki kameradan suratga oling.')
      return
    }

    if (!session) {
      setError('Sessiya topilmadi. Qayta login qiling.')
      return
    }

    if (!aiReady) {
      setError(
        healthError ||
          "Online AI providerlar hali sozlanmagan. Serverda PLANTNET_API_KEY yoki OPENAI_API_KEY kiritilishi kerak.",
      )
      return
    }

    setSubmitting(true)
    setError('')
    setProgress({ current: 0, total: images.length })

    const createdScans = []

    try {
      for (const [index, imageSrc] of images.entries()) {
        setProgress({ current: index + 1, total: images.length })

        const analysis = await analyzePlantImage(imageSrc, session.token)
        const scan = await platformService.createScan(session, {
          imageSrc,
          analysis,
        })

        createdScans.push(scan)
      }

      setImages([])
      setRecentScans((current) => [...createdScans.slice().reverse(), ...current].slice(0, 4))

      if (createdScans.length === 1) {
        navigate(`/results/${createdScans[0].id}`)
        return
      }

      navigate('/history', {
        state: {
          createdCount: createdScans.length,
          latestScanId: createdScans.at(-1)?.id ?? null,
        },
      })
    } catch (scanError) {
      if (createdScans.length) {
        setRecentScans((current) => [...createdScans.slice().reverse(), ...current].slice(0, 4))
        setImages((current) => current.slice(createdScans.length))
        setError(
          `${createdScans.length} ta rasm saqlandi, lekin ${createdScans.length + 1}-rasmda xatolik: ${scanError.message}`,
        )
      } else {
        setError(scanError.message)
      }
    } finally {
      setSubmitting(false)
      setProgress({ current: 0, total: 0 })
    }
  }

  return (
    <div className={compact ? 'space-y-4' : 'grid gap-6 xl:grid-cols-[1.1fr_0.9fr] xl:items-start'}>
      <MotionSection
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="card p-5 sm:p-7"
      >
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="label-eyebrow">Diagnostika</p>
            <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Barglarni skan qiling
            </h1>
          </div>
          <span className={aiReady ? 'badge-accent' : 'badge'}>
            <Activity className="h-3.5 w-3.5" />
            {checkingHealth ? 'Tekshirilmoqda...' : aiReady ? 'AI tayyor' : 'AI sozlanmagan'}
          </span>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-ink-muted">Ekin turi (Bayesian filtr):</span>
          <select
            value={cropKey}
            onChange={(event) => {
              setCropKey(event.target.value)
              window.localStorage.setItem('agro_active_crop', event.target.value)
            }}
            aria-label="Ekin turini tanlash"
            className="rounded-xl border border-line bg-stone px-3 py-1.5 text-xs font-semibold text-ink outline-none focus:border-accent"
          >
            {Object.values(CROP_PROFILES).map((item) => (
              <option key={item.key} value={item.key} className="bg-white text-slate-900">
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <CameraCapture images={images} onImagesChange={setImages} maxImages={MAX_BATCH_IMAGES} />

        {error ? <div className="alert-error mt-4">{error}</div> : null}

        {!checkingHealth && (!aiReady || healthError) ? (
          <div className="alert-warning mt-4 space-y-1.5">
            <p className="font-medium">
              {healthError
                ? "Backend server bilan aloqa o'rnatilmadi."
                : "AI tahlil provayderlari serverda sozlanmagan."}
            </p>
            <p className="text-xs leading-5">
              {healthError ||
                "PLANTNET_API_KEY yoki OPENAI_API_KEY ni .env va Vercel production muhitiga qo'shib, qayta tekshiring."}
            </p>
          </div>
        ) : null}

        {submitting && progress.total ? (
          <div className="alert-info mt-4 flex items-center gap-2.5">
            <LoaderCircle className="h-4 w-4 animate-spin" />
            <span>
              {progress.current} / {progress.total} rasm tahlil qilinmoqda...
            </span>
          </div>
        ) : null}

        <div className="mt-5 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleAnalyze}
            disabled={submitting || !aiReady || !images.length}
            className="button-accent flex-1 py-3 sm:flex-none sm:px-6"
          >
            {submitting ? (
              <>
                <LoaderCircle className="h-4 w-4 animate-spin" />
                Tahlil qilinmoqda...
              </>
            ) : (
              <>
                <ScanSearch className="h-4 w-4" />
                {images.length > 1 ? `${images.length} ta rasmni tahlil qilish` : 'Kasallikni aniqlash'}
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setImages([])
              setError('')
            }}
            disabled={submitting}
            className="button-secondary py-3"
          >
            Tozalash
          </button>
        </div>
      </MotionSection>

      <div className="space-y-4">
        <section className="card p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-accent" />
              <h2 className="font-display text-sm font-semibold text-ink">Ulanish holati</h2>
            </div>
            <button
              type="button"
              onClick={loadHealth}
              disabled={checkingHealth}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1 text-xs font-medium text-ink-secondary transition hover:bg-stone hover:text-ink disabled:opacity-50"
            >
              <RefreshCcw className={`h-3 w-3 ${checkingHealth ? 'animate-spin' : ''}`} />
              Tekshirish
            </button>
          </div>

          <div className="mt-3.5 grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
            <StatusPill
              label="Backend API"
              ok={Boolean(health?.ok)}
              detail={health?.ok ? 'Online' : 'Offline'}
            />
            <StatusPill
              label="Database"
              ok={health?.database === 'supabase-postgres'}
              detail={
                health?.database === 'supabase-postgres'
                  ? 'Supabase'
                  : health?.database === 'pg-mem-fallback'
                    ? 'Vaqtinchalik (pg-mem)'
                    : 'Noma’lum'
              }
            />
            <StatusPill
              label="PlantNet API"
              ok={Boolean(health?.providers?.plantnet)}
              detail={health?.providers?.plantnet ? 'Faol' : 'Kalit yo’q'}
            />
            <StatusPill
              label="OpenAI Vision"
              ok={Boolean(health?.providers?.openai)}
              detail={
                health?.providers?.openai
                  ? health?.openaiModel || 'Faol'
                  : 'Kalit yo’q'
              }
            />
          </div>
        </section>

        <section className="card p-5">
          <div className="flex items-center gap-2">
            <Bot className="h-4 w-4 text-accent" />
            <h2 className="font-display text-sm font-semibold text-ink">AI tahlil tartibi</h2>
          </div>
          <ul className="mt-3 space-y-2 text-xs leading-5 text-ink-secondary">
            <li>• Rasm yuklanganda avtomatik siqiladi va tezroq uzatiladi.</li>
            <li>• PlantNet asosiy, OpenAI Vision zaxira provider sifatida ishlaydi.</li>
            <li>• Bir vaqtda {MAX_BATCH_IMAGES} tagacha rasm tahlil qilib tarixga saqlash mumkin.</li>
          </ul>
        </section>

        <section className="card p-5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-accent" />
            <h2 className="font-display text-sm font-semibold text-ink">So'nggi scanlar</h2>
          </div>

          <div className="mt-3.5 space-y-2">
            {recentScans.length ? (
              recentScans.map((scan) => (
                <button
                  key={scan.id}
                  type="button"
                  onClick={() => navigate(`/results/${scan.id}`)}
                  className="flex w-full items-center gap-3 rounded-xl border border-line bg-paper p-2.5 text-left transition hover:border-line-strong hover:bg-stone"
                >
                  <img
                    src={scan.imageSrc}
                    alt={scan.diseaseName}
                    className="h-12 w-12 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">{scan.diseaseName}</p>
                    <p className="text-xs text-ink-muted">{formatDateTime(scan.createdAt)}</p>
                  </div>
                  <span className="badge tabular-nums">{scan.confidence}%</span>
                </button>
              ))
            ) : (
              <div className="rounded-xl border border-dashed border-line-strong px-4 py-5 text-center text-xs text-ink-muted">
                Hozircha scanlar yo'q.
              </div>
            )}
          </div>
        </section>

        <section className="card flex items-start gap-3 p-5">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <p className="text-xs leading-5 text-ink-secondary">
            Yuqori aniqlik uchun bargni tekis fonda, tabiiy yorug'likda va ortiqcha soyalarsiz suratga
            oling.
          </p>
        </section>
      </div>
    </div>
  )
}
