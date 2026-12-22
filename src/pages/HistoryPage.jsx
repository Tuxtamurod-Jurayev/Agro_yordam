import { Clock3, LoaderCircle, ScanSearch, Search, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ConfirmModal } from '../components/ConfirmModal'
import { useAuth } from '../context/AuthContext'
import { platformService } from '../services/platformService'
import { isNativeApp } from '../services/runtime'
import { formatDateTime } from '../utils/format'

export function HistoryPage() {
  const [scans, setScans] = useState([])
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const { session } = useAuth()
  const location = useLocation()
  const createdCount = location.state?.createdCount ?? 0
  const latestScanId = location.state?.latestScanId ?? null
  const compact = isNativeApp

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim())
    }, 250)

    return () => clearTimeout(timer)
  }, [search])

  useEffect(() => {
    let active = true

    async function loadScans() {
      if (!session) {
        return
      }

      setLoading(true)
      setError('')

      try {
        const nextScans = await platformService.getUserScans(
          session,
          debouncedSearch ? { search: debouncedSearch } : {},
        )
        if (active) {
          setScans(nextScans)
        }
      } catch (loadError) {
        if (active) {
          setError(loadError.message)
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadScans()

    return () => {
      active = false
    }
  }, [debouncedSearch, session])

  async function handleConfirmDelete() {
    if (!deleteTarget || !session) {
      return
    }

    setDeleting(true)
    setError('')

    try {
      await platformService.deleteScan(session, deleteTarget.id)
      setScans((current) => current.filter((item) => item.id !== deleteTarget.id))
      setDeleteTarget(null)
    } catch (deleteError) {
      setError(deleteError.message)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-5">
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Natijani o'chirish"
        description={`"${deleteTarget?.diseaseName ?? ''}" tahlil natijasi tarixdan butunlay o'chiriladi. Davom etasizmi?`}
        confirmLabel="O'chirish"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />

      <section className="card p-5 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="label-eyebrow">Tarix</p>
            <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Oxirgi tahlillar
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-ink-secondary">
              Saqlangan barg skanlari. Admin barcha foydalanuvchilar natijalarini ko'ra oladi.
            </p>
          </div>
          <Link to="/scan" className="button-accent w-full sm:w-auto">
            Yangi scan
          </Link>
        </div>

        <label className="relative mt-5 block max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            className="input-field pl-10"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Kasallik nomi yoki xulosa bo'yicha qidirish"
          />
        </label>
      </section>

      {createdCount ? (
        <section className="alert-success">
          {createdCount} ta rasm muvaffaqiyatli tahlil qilindi va tarixga saqlandi.
          {latestScanId ? (
            <Link to={`/results/${latestScanId}`} className="ml-2 font-semibold underline underline-offset-2">
              Oxirgi natijani ochish
            </Link>
          ) : null}
        </section>
      ) : null}

      {error ? <section className="alert-error">{error}</section> : null}

      {loading ? (
        <section className="card flex items-center justify-center gap-3 p-10 text-sm text-ink-secondary">
          <LoaderCircle className="h-4 w-4 animate-spin text-accent" />
          Tarix yuklanmoqda...
        </section>
      ) : scans.length ? (
        <section className={`grid gap-4 ${compact ? '' : 'md:grid-cols-2 xl:grid-cols-3'}`}>
          {scans.map((scan) => (
            <article key={scan.id} className="card group flex flex-col overflow-hidden transition hover:border-line-strong">
              <Link to={`/results/${scan.id}`} className="flex flex-1 flex-col">
                <img
                  src={scan.imageSrc}
                  alt={scan.diseaseName}
                  className="aspect-[4/3] w-full bg-stone object-cover"
                />
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-display text-base font-semibold text-ink">{scan.diseaseName}</h2>
                    <span className="badge-accent shrink-0 tabular-nums">{scan.confidence}%</span>
                  </div>
                  <p className="mt-2 line-clamp-2 flex-1 text-xs leading-5 text-ink-secondary">
                    {scan.summary}
                  </p>
                </div>
              </Link>
              <div className="flex items-center justify-between border-t border-line bg-paper/60 px-4 py-2.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] text-ink-muted">
                  <Clock3 className="h-3.5 w-3.5" />
                  {formatDateTime(scan.createdAt)}
                </span>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(scan)}
                  aria-label="Natijani o'chirish"
                  className="rounded-lg p-1.5 text-ink-muted transition hover:bg-[#FBEFEF] hover:text-[#A62C2B]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <section className="card flex flex-col items-center justify-center gap-3 p-10 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-stone text-accent">
            <ScanSearch className="h-5 w-5" />
          </div>
          <h2 className="font-display text-lg font-semibold text-ink">
            {debouncedSearch ? 'Mos natija topilmadi' : "Hozircha tarix bo'sh"}
          </h2>
          <p className="max-w-sm text-sm text-ink-secondary">
            {debouncedSearch
              ? "Boshqa kalit so'z bilan qidirib ko'ring."
              : "Birinchi barg rasmini yuklab, tahlil natijasini shu yerda ko'rasiz."}
          </p>
          {!debouncedSearch ? (
            <Link to="/scan" className="button-accent mt-2">
              Birinchi scan
            </Link>
          ) : null}
        </section>
      )}
    </div>
  )
}
