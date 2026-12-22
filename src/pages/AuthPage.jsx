import { LoaderCircle, LogIn, ShieldCheck, Sprout, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { isNativeApp } from '../services/runtime'

const loginDefaults = { email: '', password: '' }
const registerDefaults = { name: '', email: '', password: '' }

export function AuthPage() {
  const [mode, setMode] = useState('login')
  const [loginForm, setLoginForm] = useState(loginDefaults)
  const [registerForm, setRegisterForm] = useState(registerDefaults)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const { signIn, signUp } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from ?? '/scan'

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      if (mode === 'login') {
        await signIn(loginForm)
      } else {
        await signUp(registerForm)
      }

      navigate(redirectTo, { replace: true })
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setSubmitting(false)
    }
  }

  function switchMode(nextMode) {
    setMode(nextMode)
    setError('')
  }

  return (
    <div
      className={
        isNativeApp
          ? 'space-y-4'
          : 'mx-auto grid max-w-4xl gap-6 py-4 lg:grid-cols-[0.88fr_1.12fr] lg:items-start'
      }
    >
      <section className="card p-6 sm:p-8">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-white">
          <Sprout className="h-5 w-5" />
        </div>
        <p className="label-eyebrow mt-5">Kirish</p>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Agro Yordam hisobingiz
        </h1>
        <p className="mt-3 text-sm leading-6 text-ink-secondary">
          Tizimga kiring yoki yangi akkaunt yarating. Barcha barg tahlillari va davolash tarixingiz
          shaxsiy profilingizda saqlanadi.
        </p>

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-line bg-paper p-4">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <p className="text-xs leading-5 text-ink-secondary">
            {isNativeApp
              ? 'Mobil ilova oddiy foydalanuvchilar uchun mo‘ljallangan. Admin boshqaruv paneli faqat web versiyada ishlaydi.'
              : 'Admin paneliga kirish ma’lumotlari xavfsizlik sababli interfeysda ko‘rsatilmaydi.'}
          </p>
        </div>
      </section>

      <section className="card p-6 sm:p-8">
        <div className="grid grid-cols-2 rounded-xl border border-line bg-stone p-1">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              mode === 'login' ? 'bg-surface text-ink shadow-subtle' : 'text-ink-secondary hover:text-ink'
            }`}
          >
            Kirish
          </button>
          <button
            type="button"
            onClick={() => switchMode('register')}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              mode === 'register' ? 'bg-surface text-ink shadow-subtle' : 'text-ink-secondary hover:text-ink'
            }`}
          >
            Ro'yxatdan o'tish
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === 'register' ? (
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink-secondary">To'liq ism</span>
              <input
                type="text"
                value={registerForm.name}
                onChange={(event) =>
                  setRegisterForm((current) => ({ ...current, name: event.target.value }))
                }
                required
                className="input-field"
                placeholder="Masalan: Jasur Dehqon"
              />
            </label>
          ) : null}

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-ink-secondary">Email</span>
            <input
              type="email"
              value={mode === 'login' ? loginForm.email : registerForm.email}
              onChange={(event) =>
                mode === 'login'
                  ? setLoginForm((current) => ({ ...current, email: event.target.value }))
                  : setRegisterForm((current) => ({ ...current, email: event.target.value }))
              }
              required
              className="input-field"
              placeholder="siz@example.com"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-ink-secondary">Parol</span>
            <input
              type="password"
              value={mode === 'login' ? loginForm.password : registerForm.password}
              onChange={(event) =>
                mode === 'login'
                  ? setLoginForm((current) => ({ ...current, password: event.target.value }))
                  : setRegisterForm((current) => ({ ...current, password: event.target.value }))
              }
              required
              minLength={6}
              className="input-field"
              placeholder="Kamida 6 ta belgi"
            />
          </label>

          {error ? <div className="alert-error">{error}</div> : null}

          <button type="submit" disabled={submitting} className="button-accent w-full py-3">
            {submitting ? (
              <>
                <LoaderCircle className="h-4 w-4 animate-spin" />
                Yuklanmoqda...
              </>
            ) : mode === 'login' ? (
              <>
                <LogIn className="h-4 w-4" />
                Tizimga kirish
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                Hisob yaratish
              </>
            )}
          </button>
        </form>
      </section>
    </div>
  )
}
