import { useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { MeloLogoIcon } from './PixelIcons'

interface BootScreenProps {
  onComplete: () => void
}

export function BootScreen({ onComplete }: BootScreenProps) {
  const shouldReduceMotion = useReducedMotion()
  const [progress, setProgress] = useState(shouldReduceMotion ? 100 : 8)

  useEffect(() => {
    const duration = shouldReduceMotion ? 350 : 1450
    const start = performance.now()
    let rafId = 0

    const tick = (now: number) => {
      const pct = Math.min(100, Math.round(((now - start) / duration) * 100))
      setProgress(pct)
      if (pct < 100) {
        rafId = window.requestAnimationFrame(tick)
      } else {
        onComplete()
      }
    }

    rafId = window.requestAnimationFrame(tick)

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        onComplete()
      }
    }
    window.addEventListener('keydown', handleKey)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('keydown', handleKey)
    }
  }, [onComplete, shouldReduceMotion])

  const statusText =
    progress < 40
      ? 'Loading morning sky...'
      : progress < 80
        ? 'Waking pixel cat...'
        : 'Starting MeloOS...'

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="MeloOS Boot Screen"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#141122] p-4"
    >
      <div className="melo-bevel w-full max-w-sm bg-[#f5f2fc] p-5 text-[#1b162a]">
        <div className="mb-4 flex items-center justify-between border-b-2 border-[#1b162a] bg-[#a78bfa] px-3 py-1.5">
          <div className="flex items-center gap-2">
            <MeloLogoIcon className="h-4 w-4" />
            <span className="font-pixel text-xs font-bold">MeloOS BIOS</span>
          </div>
          <span className="font-pixel text-[10px] font-bold">v1.0</span>
        </div>

        <div className="mb-4 flex items-center gap-3">
          <div className="melo-bevel-sm flex h-12 w-12 shrink-0 items-center justify-center bg-white">
            <MeloLogoIcon className="h-8 w-8" />
          </div>
          <div>
            <p className="font-pixel text-base font-bold">MeloOS</p>
            <p className="text-xs text-slate-600">{statusText}</p>
          </div>
        </div>

        <div className="melo-bevel-inset mb-4 h-5 w-full bg-white p-0.5">
          <div
            className="h-full bg-gradient-to-r from-[#ff85b3] via-[#fde047] to-[#4ade80] transition-[width] duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex items-center justify-between">
          <span className="font-pixel text-xs font-bold tabular-nums">{progress}%</span>
          <button
            type="button"
            onClick={onComplete}
            className="melo-btn font-pixel px-2.5 py-1 text-xs font-bold text-[#1b162a]"
          >
            Skip [ESC]
          </button>
        </div>
      </div>
    </div>
  )
}
