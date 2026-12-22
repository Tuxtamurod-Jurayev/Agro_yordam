import { AnimatePresence, motion } from 'framer-motion'
import { Sprout } from 'lucide-react'
import { useEffect, useState } from 'react'

export function SplashScreen({ onFinish }) {
  const [visible, setVisible] = useState(true)
  const [progress, setProgress] = useState(18)
  const MotionDiv = motion.div

  useEffect(() => {
    const t1 = setTimeout(() => setProgress(58), 420)
    const t2 = setTimeout(() => setProgress(92), 950)
    const t3 = setTimeout(() => {
      setProgress(100)
      setVisible(false)
    }, 1450)
    const t4 = setTimeout(() => onFinish?.(), 1850)

    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
      clearTimeout(t4)
    }
  }, [onFinish])

  return (
    <AnimatePresence>
      {visible ? (
        <MotionDiv
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          onClick={() => {
            setVisible(false)
            setTimeout(() => onFinish?.(), 260)
          }}
          className="fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center bg-paper p-6"
        >
          <MotionDiv
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="card flex w-full max-w-xs flex-col items-center p-8 text-center"
          >
            <motion.div
              animate={{ scale: [1, 1.06, 1] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              className="flex h-16 w-16 items-center justify-center rounded-2xl bg-accent text-white shadow-float"
            >
              <Sprout className="h-8 w-8" />
            </motion.div>

            <h1 className="mt-5 font-display text-2xl font-bold tracking-tight text-ink">
              Agro Yordam
            </h1>
            <p className="mt-1.5 text-xs font-medium text-ink-muted">
              Daladagi aqlli yordamchingiz
            </p>

            <div className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-stone">
              <motion.div
                className="h-full rounded-full bg-accent"
                initial={{ width: '10%' }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
              />
            </div>

            <p className="mt-3 text-[11px] text-ink-muted">
              {progress < 55
                ? 'Ob-havo sinxronlanmoqda...'
                : progress < 90
                  ? 'Agronomiya modeli yuklanmoqda...'
                  : 'Tayyor'}
            </p>
          </MotionDiv>
        </MotionDiv>
      ) : null}
    </AnimatePresence>
  )
}
