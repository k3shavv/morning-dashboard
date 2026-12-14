import { Pause, Play, RotateCcw, Timer, Volume2, VolumeX } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import type { FocusMode } from '../lib/storage'
import { GlassCard } from './GlassCard'

interface FocusTimerCardProps {
  mode: FocusMode
  completedToday: number
  onChangeMode: (mode: FocusMode) => void
  onCompleteFocus: () => void
}

const MODE_CONFIG: Record<
  FocusMode,
  { label: string; minutes: number; stroke: string; pillActive: string }
> = {
  focus: {
    label: 'Focus',
    minutes: 25,
    stroke: '#818cf8', // indigo-400
    pillActive: 'border-indigo-400/40 bg-indigo-500/20 text-indigo-200',
  },
  shortBreak: {
    label: 'Short',
    minutes: 5,
    stroke: '#2dd4bf', // teal-400
    pillActive: 'border-teal-400/40 bg-teal-500/20 text-teal-200',
  },
  longBreak: {
    label: 'Long',
    minutes: 15,
    stroke: '#fbbf24', // amber-400
    pillActive: 'border-amber-400/40 bg-amber-500/20 text-amber-200',
  },
}

function playCompletionChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const now = ctx.currentTime
    const notes = [523.25, 659.25, 783.99] // C5, E5, G5

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now + idx * 0.12)
      gain.gain.setValueAtTime(0.001, now + idx * 0.12)
      gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.12 + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.45)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + idx * 0.12)
      osc.stop(now + idx * 0.12 + 0.46)
    })
  } catch {
    // Ignore audio errors if blocked by browser autoplay policy.
  }
}

export function FocusTimerCard({
  mode,
  completedToday,
  onChangeMode,
  onCompleteFocus,
}: FocusTimerCardProps) {
  const shouldReduceMotion = useReducedMotion()
  const totalSeconds = MODE_CONFIG[mode].minutes * 60
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds)
  const [isRunning, setIsRunning] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const endTimeRef = useRef<number | null>(null)

  // Reset countdown when mode changes
  useEffect(() => {
    setIsRunning(false)
    endTimeRef.current = null
    setSecondsLeft(MODE_CONFIG[mode].minutes * 60)
  }, [mode])

  useEffect(() => {
    if (!isRunning) {
      endTimeRef.current = null
      return
    }

    if (endTimeRef.current === null) {
      endTimeRef.current = Date.now() + secondsLeft * 1000
    }

    const interval = window.setInterval(() => {
      if (endTimeRef.current === null) return
      const remaining = Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000))
      setSecondsLeft(remaining)

      if (remaining === 0) {
        setIsRunning(false)
        endTimeRef.current = null
        if (soundEnabled) playCompletionChime()
        if (mode === 'focus') onCompleteFocus()
      }
    }, 250)

    return () => window.clearInterval(interval)
  }, [isRunning, mode, onCompleteFocus, secondsLeft, soundEnabled])

  const handleToggleRun = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(totalSeconds)
    }
    setIsRunning((prev) => !prev)
  }

  const handleReset = () => {
    setIsRunning(false)
    endTimeRef.current = null
    setSecondsLeft(totalSeconds)
  }

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const secs = String(secondsLeft % 60).padStart(2, '0')

  const progress = 1 - secondsLeft / totalSeconds
  const radius = 56
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference * (1 - progress)

  return (
    <GlassCard className="lg:col-span-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-500/15 text-indigo-300">
            <Timer className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-white">Focus Timer</h2>
            <p className="text-xs text-slate-400">
              {completedToday} {completedToday === 1 ? 'session' : 'sessions'} today
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSoundEnabled((prev) => !prev)}
          aria-label={soundEnabled ? 'Mute completion chime' : 'Enable completion chime'}
          aria-pressed={soundEnabled}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-slate-300 transition hover:bg-white/[0.08] hover:text-white"
        >
          {soundEnabled ? (
            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <VolumeX className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mode selector */}
      <div className="mb-5 grid grid-cols-3 gap-1.5 rounded-2xl border border-white/[0.07] bg-black/25 p-1">
        {(Object.keys(MODE_CONFIG) as FocusMode[]).map((key) => {
          const cfg = MODE_CONFIG[key]
          const active = mode === key
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChangeMode(key)}
              className={`rounded-xl border px-2 py-1.5 text-xs font-medium transition ${
                active
                  ? cfg.pillActive
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {cfg.label} · {cfg.minutes}m
            </button>
          )
        })}
      </div>

      {/* Circular progress ring & countdown */}
      <div className="flex flex-col items-center gap-5">
        <div className="relative flex h-36 w-36 items-center justify-center">
          <svg
            viewBox="0 0 132 132"
            className="h-full w-full -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="66"
              cy="66"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="7"
            />
            <motion.circle
              cx="66"
              cy="66"
              r={radius}
              fill="none"
              stroke={MODE_CONFIG[mode].stroke}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circumference}
              animate={{ strokeDashoffset }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.35, ease: 'easeOut' }
              }
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-3xl font-semibold tracking-tight text-white tabular-nums">
              {mins}:{secs}
            </span>
            <span className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">
              {isRunning ? 'Running' : secondsLeft === 0 ? 'Done' : 'Ready'}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleToggleRun}
            className="inline-flex items-center gap-2 rounded-full border border-indigo-400/40 bg-indigo-500/25 px-5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500/35"
          >
            {isRunning ? (
              <>
                <Pause className="h-4 w-4" aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>{secondsLeft === 0 ? 'Restart' : 'Start'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset timer"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-slate-300 transition hover:bg-white/[0.1] hover:text-white"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </GlassCard>
  )
}
