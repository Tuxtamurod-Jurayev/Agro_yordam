import { AlertTriangle, KeyRound, LoaderCircle, Save, Trash2, UserRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ConfirmModal } from '../components/ConfirmModal'
import { useAuth } from '../context/AuthContext'
import { isNativeApp } from '../services/runtime'

const profileDefaults = {
  name: '',
  email: '',
  phone: '',
  region: '',
  farmName: '',
}

export function AccountPage() {
  const { session, user, refreshSession, updateProfile, updatePassword, deleteAccount } = useAuth()
  const [profileForm, setProfileForm] = useState(profileDefaults)
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', nextPassword: '' })
  const [stats, setStats] = useState(null)
  const [profileFeedback, setProfileFeedback] = useState({ error: '', message: '' })
  const [passwordFeedback, setPasswordFeedback] = useState({ error: '', message: '' })
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const navigate = useNavigate()
  const compact = isNativeApp

  useEffect(() => {
    setProfileForm({
      name: user?.name ?? '',
      email: user?.email ?? '',
      phone: user?.phone ?? '',
      region: user?.region ?? '',
      farmName: user?.farmName ?? '',
    })
    setStats(session?.stats ?? null)
  }, [session, user])

  async function handleProfileSave(event) {
    event.preventDefault()
    setSavingProfile(true)
    setProfileFeedback({ error: '', message: '' })

    try {
      await updateProfile(profileForm)
      const nextSession = await refreshSession()
      setStats(nextSession?.stats ?? null)
      setProfileFeedback({ error: '', message: 'Profil muvaffaqiyatli yangilandi.' })
    } catch (submitError) {
      setProfileFeedback({ error: submitError.message, message: '' })
    } finally {
      setSavingProfile(false)
    }
  }

  async function handlePasswordSave(event) {
    event.preventDefault()
    setSavingPassword(true)
    setPasswordFeedback({ error: '', message: '' })

    try {
      await updatePassword(passwordForm)
      setPasswordForm({ currentPassword: '', nextPassword: '' })
      setPasswordFeedback({ error: '', message: 'Parol muvaffaqiyatli yangilandi.' })
    } catch (submitError) {
      setPasswordFeedback({ error: submitError.message, message: '' })
    } finally {
      setSavingPassword(false)
    }
  }

  async function handleDeleteAccount() {
    setDeleting(true)
    setProfileFeedback({ error: '', message: '' })

    try {
      await deleteAccount()
      navigate('/auth', { replace: true })
    } catch (submitError) {
      setProfileFeedback({ error: submitError.message, message: '' })
      setDeleting(false)
      setConfirmOpen(false)
    }
  }

  return (
    <div className={compact ? 'space-y-4' : 'grid gap-6 xl:grid-cols-[1.05fr_0.95fr] xl:items-start'}>
      <ConfirmModal
        open={confirmOpen}
        title="Hisobni o'chirish"
        description="Hisobingiz va unga tegishli barcha scan natijalari butunlay o'chiriladi. Bu amalni ortga qaytarib bo'lmaydi."
        confirmLabel="Hisobni o'chirish"
        loading={deleting}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleDeleteAccount}
      />

      <section className="space-y-5">
        <div className="card p-5 sm:p-7">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-stone text-accent">
              <UserRound className="h-5 w-5" />
            </div>
            <div>
              <p className="label-eyebrow">Akkaunt</p>
              <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink">
                Profil boshqaruvi
              </h1>
              <p className="mt-1 text-sm text-ink-secondary">
                Ism, email va xo'jalik ma'lumotlarini tahrirlang.
              </p>
            </div>
          </div>

          <form onSubmit={handleProfileSave} className="mt-6 grid gap-4 md:grid-cols-2">
            <label className="space-y-1.5">
              <span className="text-xs font-medium text-ink-secondary">To'liq ism</span>
              <input
                className="input-field"
                value={profileForm.name}
                onChange={(event) => setProfileForm((current) => ({ ...current, name: event.target.value }))}
                required
              />
            </label>
            <label className="space-y-1.5">
              <span className="text-xs font-medium text-ink-secondary">Email</span>
              <input
                className="input-field"
                type="email"
                value={profileForm.email}
                onChange={(event) => setProfileForm((current) => ({ ...current, email: event.target.value }))}
                required
              />
            </label>
            <label className="space-y-1.5">
              <span className="text-xs font-medium text-ink-secondary">Telefon</span>
              <input
                className="input-field"
                value={profileForm.phone}
                onChange={(event) => setProfileForm((current) => ({ ...current, phone: event.target.value }))}
              />
            </label>
            <label className="space-y-1.5">
              <span className="text-xs font-medium text-ink-secondary">Hudud</span>
              <input
                className="input-field"
                value={profileForm.region}
                onChange={(event) => setProfileForm((current) => ({ ...current, region: event.target.value }))}
              />
            </label>
            <label className="space-y-1.5 md:col-span-2">
              <span className="text-xs font-medium text-ink-secondary">Xo'jalik nomi</span>
              <input
                className="input-field"
                value={profileForm.farmName}
                onChange={(event) => setProfileForm((current) => ({ ...current, farmName: event.target.value }))}
              />
            </label>

            {profileFeedback.error ? (
              <div className="alert-error md:col-span-2">{profileFeedback.error}</div>
            ) : null}
            {profileFeedback.message ? (
              <div className="alert-success md:col-span-2">{profileFeedback.message}</div>
            ) : null}

            <div className="md:col-span-2">
              <button type="submit" disabled={savingProfile} className="button-accent w-full sm:w-auto">
                {savingProfile ? (
                  <>
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                    Saqlanmoqda...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Saqlash
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        <div className="card p-5 sm:p-7">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-stone text-accent">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">Parolni almashtirish</h2>
              <p className="mt-1 text-sm text-ink-secondary">
                Joriy parolni tasdiqlang va yangi parol belgilang.
              </p>
            </div>
          </div>

          <form onSubmit={handlePasswordSave} className="mt-6 grid gap-4 md:grid-cols-2">
            <label className="space-y-1.5">
              <span className="text-xs font-medium text-ink-secondary">Joriy parol</span>
              <input
                className="input-field"
                type="password"
                value={passwordForm.currentPassword}
                onChange={(event) =>
                  setPasswordForm((current) => ({ ...current, currentPassword: event.target.value }))
                }
                required
              />
            </label>
            <label className="space-y-1.5">
              <span className="text-xs font-medium text-ink-secondary">Yangi parol</span>
              <input
                className="input-field"
                type="password"
                value={passwordForm.nextPassword}
                onChange={(event) =>
                  setPasswordForm((current) => ({ ...current, nextPassword: event.target.value }))
                }
                required
                minLength={6}
              />
            </label>

            {passwordFeedback.error ? (
              <div className="alert-error md:col-span-2">{passwordFeedback.error}</div>
            ) : null}
            {passwordFeedback.message ? (
              <div className="alert-success md:col-span-2">{passwordFeedback.message}</div>
            ) : null}

            <div className="md:col-span-2">
              <button type="submit" disabled={savingPassword} className="button-primary w-full sm:w-auto">
                {savingPassword ? (
                  <>
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                    Yangilanmoqda...
                  </>
                ) : (
                  <>
                    <KeyRound className="h-4 w-4" />
                    Parolni yangilash
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </section>

      <section className="space-y-5">
        <div className="card p-5 sm:p-7">
          <p className="label-eyebrow">Statistika</p>
          <h2 className="mt-1.5 font-display text-lg font-semibold text-ink">Shaxsiy ko'rsatkichlar</h2>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-line bg-paper p-4">
              <p className="text-xs font-medium text-ink-muted">Jami scan</p>
              <p className="mt-1.5 font-display text-3xl font-bold tabular-nums text-ink">
                {stats?.totals?.totalScans ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-line bg-paper p-4">
              <p className="text-xs font-medium text-ink-muted">O'rtacha ishonch</p>
              <p className="mt-1.5 font-display text-3xl font-bold tabular-nums text-ink">
                {stats?.totals?.avgConfidence ?? 0}%
              </p>
            </div>
          </div>
          <div className="mt-4 space-y-2">
            {(stats?.topDiseases ?? []).length ? (
              stats.topDiseases.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between rounded-xl border border-line bg-paper px-4 py-2.5 text-sm"
                >
                  <span className="font-medium text-ink">{item.name}</span>
                  <span className="tabular-nums text-ink-muted">{item.count} ta</span>
                </div>
              ))
            ) : (
              <p className="rounded-xl border border-dashed border-line-strong px-4 py-5 text-center text-xs text-ink-muted">
                Hozircha scan statistikasi mavjud emas.
              </p>
            )}
          </div>
        </div>

        <div className="card border-[#EAC9C9] p-5 sm:p-7">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EAC9C9] bg-[#FBEFEF] text-[#A62C2B]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">Hisobni o'chirish</h2>
              <p className="mt-1.5 text-sm leading-6 text-ink-secondary">
                Hisob, barcha scanlar va shaxsiy ma'lumotlar butunlay o'chiriladi.
              </p>
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="button-danger mt-4 w-full sm:w-auto"
              >
                <Trash2 className="h-4 w-4" />
                Hisobni o'chirish
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
