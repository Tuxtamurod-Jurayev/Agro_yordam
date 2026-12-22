import { AnimatePresence, motion } from 'framer-motion'
import {
  CloudOff,
  Coins,
  Plus,
  RefreshCcw,
  Sprout,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { ConfirmModal } from '../components/ConfirmModal'
import {
  CROP_PROFILES,
  GROWTH_STAGES,
  calculateFieldProfitability,
  formatUzs,
  getCropByKey,
} from '../engine/agronomyEngine'
import {
  clearSyncQueue,
  enqueueSyncAction,
  getFields,
  getSyncQueue,
  removeField,
  saveField,
} from '../services/offlineStore'

const newFieldDefaults = {
  name: '',
  cropKey: 'tomato',
  stage: 'gullash',
  areaHa: '1.0',
}

export function FieldsPage() {
  const MotionDiv = motion.div
  const [fields, setFields] = useState([])
  const [pendingSync, setPendingSync] = useState(0)
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine)
  const [addFieldOpen, setAddFieldOpen] = useState(false)
  const [fieldForm, setFieldForm] = useState(newFieldDefaults)
  const [expenseFieldId, setExpenseFieldId] = useState('')
  const [expenseForm, setExpenseForm] = useState({ title: '', amount: '' })
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [syncMessage, setSyncMessage] = useState('')

  useEffect(() => {
    getFields().then(setFields)
    getSyncQueue().then((q) => setPendingSync(q.length))

    const handleOnline = async () => {
      setOnline(true)
      const q = await getSyncQueue()
      if (q.length) {
        await clearSyncQueue()
        setPendingSync(0)
        setSyncMessage(`${q.length} ta oflayn o'zgarish muvaffaqiyatli sinxronlandi.`)
      }
    }
    const handleOffline = () => setOnline(false)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  async function trackChange(action) {
    if (!online) {
      await enqueueSyncAction(action)
      const q = await getSyncQueue()
      setPendingSync(q.length)
      setSyncMessage("Offline rejim: o'zgarish navbatga yozildi, internet tiklangach sinxronlanadi.")
    }
  }

  async function handleCreateField(event) {
    event.preventDefault()
    if (!fieldForm.name.trim()) return

    const created = {
      id: `field-${Date.now()}`,
      name: fieldForm.name.trim(),
      cropKey: fieldForm.cropKey,
      stage: fieldForm.stage,
      areaHa: Math.max(0.05, Number(fieldForm.areaHa || 1)),
      healthFactor: 0.93,
      soilMoisture: 60,
      lastTreatmentDays: 7,
      expenses: [],
    }

    const next = await saveField(created)
    setFields(next)
    setFieldForm(newFieldDefaults)
    setAddFieldOpen(false)
    await trackChange({ type: 'field_create', payload: created })
  }

  async function handleAddExpense(event) {
    event.preventDefault()
    const target = fields.find((f) => f.id === expenseFieldId)
    if (!target || !expenseForm.title.trim() || Number(expenseForm.amount) <= 0) return

    const updated = {
      ...target,
      expenses: [
        ...(target.expenses || []),
        {
          id: `exp-${Date.now()}`,
          title: expenseForm.title.trim(),
          amount: Number(expenseForm.amount),
          date: new Date().toISOString().slice(0, 10),
        },
      ],
    }

    const next = await saveField(updated)
    setFields(next)
    setExpenseForm({ title: '', amount: '' })
    setExpenseFieldId('')
    await trackChange({ type: 'expense_add', fieldId: target.id })
  }

  async function handleDeleteField() {
    if (!deleteTarget) return
    const next = await removeField(deleteTarget.id)
    setFields(next)
    setDeleteTarget(null)
    await trackChange({ type: 'field_delete', fieldId: deleteTarget.id })
  }

  async function handleFlushSync() {
    await clearSyncQueue()
    setPendingSync(0)
    setSyncMessage('Barcha lokal ma’lumotlar yangilandi.')
  }

  const totals = fields.reduce(
    (acc, field) => {
      const p = calculateFieldProfitability(field)
      return {
        area: acc.area + Number(field.areaHa || 0),
        expenses: acc.expenses + p.totalExpenses,
        profit: acc.profit + p.netProfit,
      }
    },
    { area: 0, expenses: 0, profit: 0 },
  )

  return (
    <div className="space-y-4 sm:space-y-5">
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Dalani o'chirish"
        description={`"${deleteTarget?.name ?? ''}" maydoni va uning xarajatlari o'chiriladi. Davom etasizmi?`}
        confirmLabel="O'chirish"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDeleteField}
      />

      {/* Add Field Modal */}
      <AnimatePresence>
        {addFieldOpen ? (
          <MotionDiv
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-backdrop"
            onClick={() => setAddFieldOpen(false)}
          >
            <MotionDiv
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              className="modal-panel max-w-md"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-line pb-3">
                <h2 className="font-display text-lg font-bold text-ink">Yangi ekin maydoni</h2>
                <button
                  type="button"
                  onClick={() => setAddFieldOpen(false)}
                  className="rounded-lg p-1 text-ink-muted hover:bg-stone hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form onSubmit={handleCreateField} className="mt-4 space-y-3.5">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-ink-secondary">Dala nomi</span>
                  <input
                    className="input-field"
                    value={fieldForm.name}
                    onChange={(e) => setFieldForm((c) => ({ ...c, name: e.target.value }))}
                    placeholder="Masalan: G'arbiy bog'"
                    required
                  />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-ink-secondary">Ekin</span>
                    <select
                      className="input-field"
                      value={fieldForm.cropKey}
                      onChange={(e) => setFieldForm((c) => ({ ...c, cropKey: e.target.value }))}
                    >
                      {Object.values(CROP_PROFILES).map((c) => (
                        <option key={c.key} value={c.key} className="bg-white text-slate-900">
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-ink-secondary">Maydon (ga)</span>
                    <input
                      type="number"
                      step="0.05"
                      min="0.05"
                      className="input-field"
                      value={fieldForm.areaHa}
                      onChange={(e) => setFieldForm((c) => ({ ...c, areaHa: e.target.value }))}
                      required
                    />
                  </label>
                </div>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-ink-secondary">O'sish bosqichi</span>
                  <select
                    className="input-field"
                    value={fieldForm.stage}
                    onChange={(e) => setFieldForm((c) => ({ ...c, stage: e.target.value }))}
                  >
                    {GROWTH_STAGES.map((s) => (
                      <option key={s.key} value={s.key} className="bg-white text-slate-900">
                        {s.label}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setAddFieldOpen(false)} className="button-secondary">
                    Bekor
                  </button>
                  <button type="submit" className="button-accent">
                    Qo'shish
                  </button>
                </div>
              </form>
            </MotionDiv>
          </MotionDiv>
        ) : null}
      </AnimatePresence>

      {/* Add Expense Modal */}
      <AnimatePresence>
        {expenseFieldId ? (
          <MotionDiv
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-backdrop"
            onClick={() => setExpenseFieldId('')}
          >
            <MotionDiv
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              className="modal-panel max-w-md"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-line pb-3">
                <h2 className="font-display text-lg font-bold text-ink">Xarajat qo'shish</h2>
                <button
                  type="button"
                  onClick={() => setExpenseFieldId('')}
                  className="rounded-lg p-1 text-ink-muted hover:bg-stone hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form onSubmit={handleAddExpense} className="mt-4 space-y-3.5">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-ink-secondary">Nima uchun</span>
                  <input
                    className="input-field"
                    value={expenseForm.title}
                    onChange={(e) => setExpenseForm((c) => ({ ...c, title: e.target.value }))}
                    placeholder="Masalan: Fungitsid yoki yoqilg'i"
                    required
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-ink-secondary">Summa (so'm)</span>
                  <input
                    type="number"
                    min="1000"
                    step="1000"
                    className="input-field"
                    value={expenseForm.amount}
                    onChange={(e) => setExpenseForm((c) => ({ ...c, amount: e.target.value }))}
                    placeholder="500000"
                    required
                  />
                </label>
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setExpenseFieldId('')} className="button-secondary">
                    Bekor
                  </button>
                  <button type="submit" className="button-accent">
                    Saqlash
                  </button>
                </div>
              </form>
            </MotionDiv>
          </MotionDiv>
        ) : null}
      </AnimatePresence>

      {/* Header + Totals */}
      <section className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="label-eyebrow">Offline-First Hisob</p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink">
              Dalalarim & Hisob
            </h1>
          </div>
          <button type="button" onClick={() => setAddFieldOpen(true)} className="button-accent">
            <Plus className="h-4 w-4" />
            Yangi dala
          </button>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2.5">
          <div className="card-muted p-3.5">
            <p className="text-[11px] text-ink-muted">Umumiy maydon</p>
            <p className="mt-1 font-display text-lg font-bold tabular-nums text-ink">
              {totals.area.toFixed(2)} ga
            </p>
          </div>
          <div className="card-muted p-3.5">
            <p className="text-[11px] text-ink-muted">Xarajatlar</p>
            <p className="mt-1 font-display text-lg font-bold tabular-nums text-ink">
              {formatUzs(totals.expenses)}
            </p>
          </div>
          <div className="card-muted p-3.5">
            <p className="text-[11px] text-ink-muted">Prognoz foyda</p>
            <p className="mt-1 font-display text-lg font-bold tabular-nums text-accent">
              {formatUzs(totals.profit)}
            </p>
          </div>
        </div>

        {pendingSync > 0 || !online ? (
          <div className="alert-warning mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5">
              <CloudOff className="h-4 w-4" />
              {pendingSync > 0
                ? `${pendingSync} ta o'zgarish sinxronlash navbatida (IndexedDB)`
                : "Offline rejim: ma'lumotlar qurilmada saqlanmoqda"}
            </span>
            {online && pendingSync > 0 ? (
              <button type="button" onClick={handleFlushSync} className="inline-flex items-center gap-1 font-semibold underline">
                <RefreshCcw className="h-3.5 w-3.5" />
                Sinxronlash
              </button>
            ) : null}
          </div>
        ) : null}

        {syncMessage ? <div className="alert-success mt-3 text-xs">{syncMessage}</div> : null}
      </section>

      {/* Field Cards */}
      <section className="grid gap-4 md:grid-cols-2">
        {fields.map((field) => {
          const crop = getCropByKey(field.cropKey)
          const prof = calculateFieldProfitability(field)
          const stageLabel = GROWTH_STAGES.find((s) => s.key === field.stage)?.label ?? field.stage

          return (
            <article key={field.id} className="card flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                    <Sprout className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-base font-bold text-ink">{field.name}</h2>
                    <p className="text-xs text-ink-muted">
                      {crop.name} · {field.areaHa} ga · {stageLabel}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(field)}
                  aria-label="Dalani o'chirish"
                  className="rounded-lg p-1.5 text-ink-muted transition hover:bg-[#FBEFEF] hover:text-[#A62C2B]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                <div className="card-muted p-3">
                  <p className="text-ink-muted">Kutilayotgan hosil</p>
                  <p className="mt-1 font-semibold tabular-nums text-ink">
                    {prof.expectedYieldKg.toLocaleString('uz-UZ')} kg
                  </p>
                </div>
                <div className="card-muted p-3">
                  <p className="text-ink-muted">Rentabellik (ROI)</p>
                  <p className="mt-1 inline-flex items-center gap-1 font-semibold tabular-nums text-accent">
                    <TrendingUp className="h-3.5 w-3.5" />
                    {prof.roiPct}%
                  </p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-xs">
                <span className="text-ink-muted">
                  Xarajat: <strong className="text-ink">{formatUzs(prof.totalExpenses)}</strong>
                </span>
                <span className="font-semibold text-accent">
                  Foyda: {formatUzs(prof.netProfit)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setExpenseFieldId(field.id)}
                className="button-secondary mt-4 w-full text-xs"
              >
                <Coins className="h-3.5 w-3.5" />
                Xarajat qo'shish
              </button>
            </article>
          )
        })}
      </section>
    </div>
  )
}
