import { LoaderCircle, ShieldAlert } from 'lucide-react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { isNativeApp } from '../services/runtime'

export function ProtectedRoute({ children, requireAdmin = false }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="card flex items-center gap-3 px-5 py-3.5 text-sm text-ink-secondary">
          <LoaderCircle className="h-4 w-4 animate-spin text-accent" />
          Sessiya yuklanmoqda...
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/auth" replace state={{ from: location.pathname }} />
  }

  if (requireAdmin && user.role !== 'admin') {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="card max-w-md space-y-3 p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#EED8AE] bg-[#FDF6E9] text-[#9A6012]">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <h2 className="font-display text-xl font-semibold text-ink">Bu bo'lim faqat admin uchun</h2>
          <p className="text-sm leading-6 text-ink-secondary">
            Statistik monitoring panelini ko'rish uchun admin hisobiga kiring.
          </p>
        </div>
      </div>
    )
  }

  if (requireAdmin && isNativeApp) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="card max-w-md space-y-3 p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#EED8AE] bg-[#FDF6E9] text-[#9A6012]">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <h2 className="font-display text-xl font-semibold text-ink">Admin panel web uchun ochiladi</h2>
          <p className="text-sm leading-6 text-ink-secondary">
            APK oddiy foydalanuvchilar uchun mo'ljallangan. Admin monitoringni web versiyada ishlating.
          </p>
        </div>
      </div>
    )
  }

  return children
}
