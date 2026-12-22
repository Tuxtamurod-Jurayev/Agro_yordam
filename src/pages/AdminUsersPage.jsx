import { AnimatePresence, motion } from 'framer-motion'
import {
  Activity,
  LoaderCircle,
  Plus,
  RefreshCcw,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserCog,
  UserX,
  Users,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { ConfirmModal } from '../components/ConfirmModal'
import { useAuth } from '../context/AuthContext'
import { platformService } from '../services/platformService'
import { formatDateTime } from '../utils/format'

const formDefaults = {
  name: '',
  email: '',
  password: '',
  role: 'user',
  phone: '',
  region: '',
  farmName: '',
  status: 'active',
}

function UserModal({ open, form, saving, error, onClose, onChange, onSubmit }) {
  const MotionDiv = motion.div

  useEffect(() => {
    if (!open) {
      return undefined
    }

    function onKeyDown(event) {
      if (event.key === 'Escape' && !saving) {
        onClose()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose, open, saving])

  return (
    <AnimatePresence>
      {open ? (
        <MotionDiv
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="modal-backdrop"
          onClick={() => {
            if (!saving) {
              onClose()
            }
          }}
        >
          <MotionDiv
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="modal-panel max-w-xl"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
              <div>
                <p className="label-eyebrow">Yangi foydalanuvchi</p>
                <h2 className="mt-1 font-display text-xl font-semibold text-ink">
                  Foydalanuvchi yaratish
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                aria-label="Yopish"
                className="rounded-lg p-1.5 text-ink-muted transition hover:bg-stone hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={onSubmit} className="mt-5 grid gap-3.5 md:grid-cols-2">
              <label className="space-y-1">
                <span className="text-xs font-medium text-ink-secondary">To'liq ism</span>
                <input
                  className="input-field"
                  placeholder="Masalan: Jasur Aliyev"
                  value={form.name}
                  onChange={(event) => onChange('name', event.target.value)}
                  required
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-medium text-ink-secondary">Email</span>
                <input
                  className="input-field"
                  placeholder="user@example.com"
                  type="email"
                  value={form.email}
                  onChange={(event) => onChange('email', event.target.value)}
                  required
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-medium text-ink-secondary">Parol</span>
                <input
                  className="input-field"
                  placeholder="Kamida 6 belgi"
                  type="password"
                  minLength={6}
                  value={form.password}
                  onChange={(event) => onChange('password', event.target.value)}
                  required
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-medium text-ink-secondary">Rol</span>
                <select
                  className="input-field"
                  value={form.role}
                  onChange={(event) => onChange('role', event.target.value)}
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-xs font-medium text-ink-secondary">Telefon</span>
                <input
                  className="input-field"
                  placeholder="+998 ..."
                  value={form.phone}
                  onChange={(event) => onChange('phone', event.target.value)}
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-medium text-ink-secondary">Hudud</span>
                <input
                  className="input-field"
                  placeholder="Viloyat / tuman"
                  value={form.region}
                  onChange={(event) => onChange('region', event.target.value)}
                />
              </label>
              <label className="space-y-1 md:col-span-2">
                <span className="text-xs font-medium text-ink-secondary">Xo'jalik nomi</span>
                <input
                  className="input-field"
                  placeholder="Fermer xo'jaligi nomi"
                  value={form.farmName}
                  onChange={(event) => onChange('farmName', event.target.value)}
                />
              </label>

              {error ? <div className="alert-error md:col-span-2">{error}</div> : null}

              <div className="flex justify-end gap-2.5 border-t border-line pt-4 md:col-span-2">
                <button type="button" onClick={onClose} disabled={saving} className="button-secondary">
                  Bekor qilish
                </button>
                <button type="submit" disabled={saving} className="button-accent">
                  {saving ? (
                    <>
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                      Saqlanmoqda...
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      Yaratish
                    </>
                  )}
                </button>
              </div>
            </form>
          </MotionDiv>
        </MotionDiv>
      ) : null}
    </AnimatePresence>
  )
}

export function AdminUsersPage() {
  const { session, user } = useAuth()
  const [users, setUsers] = useState([])
  const [stats, setStats] = useState({})
  const [selectedUserId, setSelectedUserId] = useState('')
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [updating, setUpdating] = useState(false)
  const [error, setError] = useState('')
  const [modalError, setModalError] = useState('')
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [form, setForm] = useState(formDefaults)
  const [editForm, setEditForm] = useState(formDefaults)

  const selectedUser = users.find((item) => item.id === selectedUserId)
  const totalUsers = users.length
  const activeUsers = users.filter((item) => item.status === 'active').length
  const inactiveUsers = users.filter((item) => item.status === 'inactive').length
  const adminUsers = users.filter((item) => item.role === 'admin').length
  const totalScans = users.reduce((sum, item) => sum + Number(item.scanCount || 0), 0)

  const summaryCards = useMemo(
    () => [
      { label: 'Userlar', value: totalUsers, icon: Users },
      { label: 'Faol', value: activeUsers, icon: UserCheck },
      { label: 'Scanlar', value: totalScans, icon: Activity },
      { label: 'Adminlar', value: adminUsers, icon: ShieldCheck },
      { label: 'Nofaol', value: inactiveUsers, icon: UserX },
    ],
    [activeUsers, adminUsers, inactiveUsers, totalScans, totalUsers],
  )

  const loadUsers = useCallback(
    async (filters = {}) => {
      setLoading(true)
      setError('')

      try {
        const result = await platformService.listUsers(session, filters)
        setUsers(result)
        setSelectedUserId((current) => {
          if (!result.length) {
            return ''
          }
          return result.some((item) => item.id === current) ? current : result[0].id
        })
      } catch (loadError) {
        setError(loadError.message)
      } finally {
        setLoading(false)
      }
    },
    [session],
  )

  useEffect(() => {
    loadUsers()
  }, [loadUsers])

  useEffect(() => {
    async function loadStats() {
      if (!selectedUserId || !session) {
        setStats({})
        return
      }

      try {
        const nextStats = await platformService.getUserStats(session, selectedUserId)
        setStats(nextStats)
      } catch (loadError) {
        setError(loadError.message)
      }
    }

    loadStats()
  }, [selectedUserId, session])

  useEffect(() => {
    if (!selectedUser) {
      setEditForm(formDefaults)
      return
    }

    setEditForm({
      name: selectedUser.name ?? '',
      email: selectedUser.email ?? '',
      password: '',
      role: selectedUser.role ?? 'user',
      phone: selectedUser.phone ?? '',
      region: selectedUser.region ?? '',
      farmName: selectedUser.farmName ?? '',
      status: selectedUser.status ?? 'active',
    })
  }, [selectedUser])

  function updateCreateForm(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function handleSearch(event) {
    event.preventDefault()
    await loadUsers({ search, role })
  }

  async function handleCreateUser(event) {
    event.preventDefault()
    setSaving(true)
    setModalError('')

    try {
      const createdUser = await platformService.createUser(session, form)
      setForm(formDefaults)
      setCreateModalOpen(false)
      await loadUsers({ search, role })
      setSelectedUserId(createdUser.id)
    } catch (saveError) {
      setModalError(saveError.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleUpdateUser(event) {
    event.preventDefault()

    if (!selectedUser) {
      return
    }

    setUpdating(true)
    setError('')

    try {
      await platformService.updateUser(session, selectedUser.id, editForm)
      await loadUsers({ search, role })
    } catch (updateError) {
      setError(updateError.message)
    } finally {
      setUpdating(false)
    }
  }

  async function handleToggleStatus(targetUser) {
    setError('')

    try {
      await platformService.updateUser(session, targetUser.id, {
        name: targetUser.name,
        email: targetUser.email,
        role: targetUser.role,
        phone: targetUser.phone ?? '',
        region: targetUser.region ?? '',
        farmName: targetUser.farmName ?? '',
        status: targetUser.status === 'active' ? 'inactive' : 'active',
      })
      await loadUsers({ search, role })
    } catch (updateError) {
      setError(updateError.message)
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) {
      return
    }

    setDeleting(true)
    setError('')

    try {
      await platformService.deleteUser(session, deleteTarget.id)
      setDeleteTarget(null)
      await loadUsers({ search, role })
    } catch (deleteError) {
      setError(deleteError.message)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <UserModal
        open={createModalOpen}
        form={form}
        saving={saving}
        error={modalError}
        onClose={() => {
          setCreateModalOpen(false)
          setModalError('')
          setForm(formDefaults)
        }}
        onChange={updateCreateForm}
        onSubmit={handleCreateUser}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Foydalanuvchini o'chirish"
        description={`${deleteTarget?.name ?? ''} va unga tegishli barcha scan natijalari butunlay o'chiriladi. Davom etasizmi?`}
        confirmLabel="O'chirish"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />

      <section className="card flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <p className="label-eyebrow">Admin panel</p>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Foydalanuvchilar
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setModalError('')
              setCreateModalOpen(true)
            }}
            className="button-accent"
          >
            <Plus className="h-4 w-4" />
            Yangi user
          </button>
          <button type="button" onClick={() => loadUsers({ search, role })} className="button-secondary">
            <RefreshCcw className="h-4 w-4" />
            Yangilash
          </button>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {summaryCards.map((item) => {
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

      {error ? <section className="alert-error">{error}</section> : null}

      <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr] xl:items-start">
        <div className="space-y-4">
          <div className="card p-4">
            <form onSubmit={handleSearch} className="grid gap-2.5 sm:grid-cols-[1fr_140px_auto]">
              <label className="relative block">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <input
                  className="input-field pl-10"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Ism yoki email..."
                />
              </label>
              <select
                className="input-field"
                value={role}
                onChange={(event) => setRole(event.target.value)}
              >
                <option value="">Barcha rollar</option>
                <option value="admin">Admin</option>
                <option value="user">User</option>
              </select>
              <button type="submit" className="button-primary">
                Qidirish
              </button>
            </form>
          </div>

          <div className="card p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-accent" />
                <h2 className="font-display text-base font-semibold text-ink">Ro'yxat</h2>
              </div>
              <span className="badge tabular-nums">{users.length}</span>
            </div>

            <div className="space-y-2">
              {loading ? (
                <div className="flex items-center justify-center gap-2 py-8 text-sm text-ink-secondary">
                  <LoaderCircle className="h-4 w-4 animate-spin text-accent" />
                  Yuklanmoqda...
                </div>
              ) : users.length ? (
                users.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedUserId(item.id)}
                    className={`w-full rounded-xl border px-4 py-3 text-left transition ${
                      selectedUserId === item.id
                        ? 'border-accent bg-accent-soft'
                        : 'border-line bg-paper hover:border-line-strong hover:bg-stone'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">{item.name}</p>
                        <p className="truncate text-xs text-ink-secondary">{item.email}</p>
                        <p className="mt-1 text-[11px] text-ink-muted">
                          {item.lastLoginAt ? `Kirish: ${formatDateTime(item.lastLoginAt)}` : 'Hali kirmagan'}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                          {item.role}
                        </p>
                        <p className="text-xs font-medium tabular-nums text-ink">{item.scanCount} scan</p>
                        <span
                          className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-medium ${
                            item.status === 'active'
                              ? 'bg-[#EBF5F0] text-[#1E6B52]'
                              : 'bg-[#FDF6E9] text-[#9A6012]'
                          }`}
                        >
                          {item.status === 'active' ? 'Faol' : 'Nofaol'}
                        </span>
                      </div>
                    </div>
                  </button>
                ))
              ) : (
                <div className="rounded-xl border border-dashed border-line-strong px-4 py-8 text-center text-xs text-ink-muted">
                  Qidiruv bo'yicha foydalanuvchi topilmadi.
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="mb-4 flex items-center gap-2">
            <UserCog className="h-4 w-4 text-accent" />
            <h2 className="font-display text-base font-semibold text-ink">Tanlangan foydalanuvchi</h2>
          </div>

          {selectedUser ? (
            <div className="space-y-5">
              <div className="rounded-xl border border-line bg-paper p-4 text-sm">
                <p className="font-semibold text-ink">{selectedUser.name}</p>
                <p className="text-xs text-ink-secondary">{selectedUser.email}</p>
                <div className="mt-3 grid gap-1 text-xs text-ink-secondary sm:grid-cols-2">
                  <p>Hudud: {selectedUser.region || '-'}</p>
                  <p>Xo'jalik: {selectedUser.farmName || '-'}</p>
                  <p>Yaratilgan: {formatDateTime(selectedUser.createdAt)}</p>
                  <p>Oxirgi kirish: {formatDateTime(selectedUser.lastLoginAt)}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-line bg-paper p-4">
                  <p className="text-xs text-ink-muted">Jami scan</p>
                  <p className="mt-1 font-display text-2xl font-bold tabular-nums text-ink">
                    {stats?.totals?.totalScans ?? 0}
                  </p>
                </div>
                <div className="rounded-xl border border-line bg-paper p-4">
                  <p className="text-xs text-ink-muted">O'rtacha ishonch</p>
                  <p className="mt-1 font-display text-2xl font-bold tabular-nums text-ink">
                    {stats?.totals?.avgConfidence ?? 0}%
                  </p>
                </div>
              </div>

              {(stats?.topDiseases ?? []).length ? (
                <div className="space-y-1.5">
                  {stats.topDiseases.map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between rounded-xl border border-line bg-paper px-3.5 py-2 text-xs"
                    >
                      <span className="font-medium text-ink">{item.name}</span>
                      <span className="tabular-nums text-ink-muted">{item.count} ta</span>
                    </div>
                  ))}
                </div>
              ) : null}

              <form onSubmit={handleUpdateUser} className="grid gap-3.5 border-t border-line pt-5 md:grid-cols-2">
                <label className="space-y-1">
                  <span className="text-xs font-medium text-ink-secondary">Ism</span>
                  <input
                    className="input-field"
                    value={editForm.name}
                    onChange={(event) => setEditForm((current) => ({ ...current, name: event.target.value }))}
                    required
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-medium text-ink-secondary">Email</span>
                  <input
                    className="input-field"
                    type="email"
                    value={editForm.email}
                    onChange={(event) => setEditForm((current) => ({ ...current, email: event.target.value }))}
                    required
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-medium text-ink-secondary">Telefon</span>
                  <input
                    className="input-field"
                    value={editForm.phone}
                    onChange={(event) => setEditForm((current) => ({ ...current, phone: event.target.value }))}
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-medium text-ink-secondary">Hudud</span>
                  <input
                    className="input-field"
                    value={editForm.region}
                    onChange={(event) => setEditForm((current) => ({ ...current, region: event.target.value }))}
                  />
                </label>
                <label className="space-y-1 md:col-span-2">
                  <span className="text-xs font-medium text-ink-secondary">Xo'jalik nomi</span>
                  <input
                    className="input-field"
                    value={editForm.farmName}
                    onChange={(event) => setEditForm((current) => ({ ...current, farmName: event.target.value }))}
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-medium text-ink-secondary">Rol</span>
                  <select
                    className="input-field"
                    value={editForm.role}
                    onChange={(event) => setEditForm((current) => ({ ...current, role: event.target.value }))}
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-medium text-ink-secondary">Holat</span>
                  <select
                    className="input-field"
                    value={editForm.status}
                    onChange={(event) => setEditForm((current) => ({ ...current, status: event.target.value }))}
                  >
                    <option value="active">Faol</option>
                    <option value="inactive">Nofaol</option>
                  </select>
                </label>
                <button type="submit" disabled={updating} className="button-accent md:col-span-2">
                  {updating ? (
                    <>
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                      Yangilanmoqda...
                    </>
                  ) : (
                    <>
                      <UserCog className="h-4 w-4" />
                      O'zgarishlarni saqlash
                    </>
                  )}
                </button>
              </form>

              <div className="flex flex-wrap gap-2.5 border-t border-line pt-4">
                <button type="button" onClick={() => handleToggleStatus(selectedUser)} className="button-secondary">
                  {selectedUser.status === 'active' ? 'Nofaol qilish' : 'Faollashtirish'}
                </button>
                {selectedUser.id !== user?.id ? (
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(selectedUser)}
                    className="button-danger"
                  >
                    <Trash2 className="h-4 w-4" />
                    O'chirish
                  </button>
                ) : null}
              </div>
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-ink-muted">
              Ma'lumotlarni ko'rish uchun ro'yxatdan user tanlang.
            </p>
          )}
        </div>
      </section>
    </div>
  )
}
