import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useMemo } from 'react'

interface AchievementPopupProps {
  visible: boolean
  onClose: () => void
}

const CONFETTI_COLORS = [
  '#ff6b9d',
  '#fde047',
  '#4ade80',
  '#38bdf8',
  '#a78bfa',
  '#fb923c',
]

export function AchievementPopup({ visible, onClose }: AchievementPopupProps) {
  const shouldReduceMotion = useReducedMotion()

  const confetti = useMemo(
    () =>
      Array.from({ length: 24 }, (_, idx) => ({
        id: idx,
        left: `${6 + ((idx * 37) % 88)}%`,
        delay: (idx % 6) * 0.06,
        duration: 1.4 + (idx % 4) * 0.25,
        color: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
      })),
    [],
  )

  return (
    <AnimatePresence>
      {visible && (
        <>
          {!shouldReduceMotion && (
            <div
              aria-hidden="true"
              className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
            >
              {confetti.map((piece) => (
                <motion.span
                  key={piece.id}
                  initial={{ y: -20, opacity: 1, rotate: 0 }}
                  animate={{ y: '105vh', opacity: [1, 1, 0], rotate: 360 }}
                  transition={{
                    duration: piece.duration,
                    delay: piece.delay,
                    ease: 'linear',
                  }}
                  style={{ left: piece.left, backgroundColor: piece.color }}
                  className="absolute top-0 h-3 w-3 border border-[#1b162a]"
                />
              ))}
            </div>
          )}

          <motion.div
            role="status"
            aria-live="polite"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -24 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.22 }}
            className="fixed top-4 left-1/2 z-[80] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2"
          >
            <div className="melo-bevel bg-[#f5f2fc] text-[#1b162a]">
              <div className="flex items-center justify-between border-b-2 border-[#1b162a] bg-[#fde047] px-3 py-1">
                <span className="font-pixel text-[11px] font-bold">
                  ACHIEVEMENT UNLOCKED
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Dismiss achievement"
                  className="melo-btn font-pixel flex h-4 w-4 items-center justify-center text-[10px] font-bold leading-none"
                >
                  ×
                </button>
              </div>
              <div className="flex items-center gap-3 p-3">
                {/* Original pixel trophy */}
                <svg
                  viewBox="0 0 16 16"
                  className="h-9 w-9 shrink-0"
                  shapeRendering="crispEdges"
                  aria-hidden="true"
                >
                  <rect x="4" y="2" width="8" height="6" fill="#facc15" />
                  <rect x="2" y="3" width="2" height="3" fill="#eab308" />
                  <rect x="12" y="3" width="2" height="3" fill="#eab308" />
                  <rect x="6" y="8" width="4" height="3" fill="#eab308" />
                  <rect x="4" y="11" width="8" height="3" fill="#1b162a" />
                  <rect x="5" y="3" width="2" height="3" fill="#fef08a" />
                </svg>
                <div>
                  <p className="font-pixel text-xs font-bold">Morning Hero!</p>
                  <p className="text-xs text-slate-600">
                    All 3+ priority tasks completed today.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
