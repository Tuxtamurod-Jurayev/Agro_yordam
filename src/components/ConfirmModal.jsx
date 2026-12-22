import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, LoaderCircle, X } from 'lucide-react'
import { useEffect } from 'react'

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = 'Tasdiqlash',
  cancelLabel = 'Bekor qilish',
  tone = 'danger',
  loading = false,
  onConfirm,
  onCancel,
}) {
  const MotionDiv = motion.div

  useEffect(() => {
    if (!open) {
      return undefined
    }

    function onKeyDown(event) {
      if (event.key === 'Escape' && !loading) {
        onCancel?.()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [loading, onCancel, open])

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
            if (!loading) {
              onCancel?.()
            }
          }}
        >
          <MotionDiv
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="modal-panel max-w-md"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-modal-title"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                    tone === 'danger'
                      ? 'border-[#EAC9C9] bg-[#FBEFEF] text-[#A62C2B]'
                      : 'border-[#C8DCE1] bg-accent-soft text-accent'
                  }`}
                >
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h2 id="confirm-modal-title" className="font-display text-lg font-semibold text-ink">
                    {title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-6 text-ink-secondary">{description}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onCancel}
                disabled={loading}
                aria-label="Yopish"
                className="rounded-lg p-1.5 text-ink-muted transition hover:bg-stone hover:text-ink disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button type="button" onClick={onCancel} disabled={loading} className="button-secondary">
                {cancelLabel}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={loading}
                className={tone === 'danger' ? 'button-danger' : 'button-primary'}
              >
                {loading ? (
                  <>
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                    Bajarilmoqda...
                  </>
                ) : (
                  confirmLabel
                )}
              </button>
            </div>
          </MotionDiv>
        </MotionDiv>
      ) : null}
    </AnimatePresence>
  )
}
