import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import type { FocusMode } from '../lib/storage'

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
    stroke: '#7c3aed',
    pillActive: 'bg-[#c4b5fd] text-[#1b162a]',
  },
  shortBreak: {
    label: 'Short',
    minutes: 5,
    stroke: '#0d9488',
    pillActive: 'bg-[#86efac] text-[#1b162a]',
  },
  longBreak: {
    label: 'Long',
    minutes: 15,
    stroke: '#d97706',
    pillActive: 'bg-[#fde047] text-[#1b162a]',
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
    const notes = [523.25, 659.25, 783.99]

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
  const radius = 52
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference * (1 - progress)

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-slate-600">
          {completedToday} {completedToday === 1 ? 'session' : 'sessions'} today
        </p>

        <button
          type="button"
          onClick={() => setSoundEnabled((prev) => !prev)}
          aria-label={soundEnabled ? 'Mute completion chime' : 'Enable completion chime'}
          aria-pressed={soundEnabled}
          className="melo-btn inline-flex h-7 w-7 items-center justify-center text-[#1b162a]"
        >
          {soundEnabled ? (
            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <VolumeX className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          )}
        </button>
      </div>

      <div className="mb-4 grid grid-cols-3 gap-1.5">
        {(Object.keys(MODE_CONFIG) as FocusMode[]).map((key) => {
          const cfg = MODE_CONFIG[key]
          const active = mode === key
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChangeMode(key)}
              className={`font-pixel border-2 border-[#1b162a] px-2 py-1 text-[11px] font-bold transition ${
                active
                  ? `${cfg.pillActive} shadow-[inset_2px_2px_0_rgba(255,255,255,0.6)]`
                  : 'bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {cfg.label} {cfg.minutes}m
            </button>
          )
        })}
      </div>

      <div className="flex flex-col items-center gap-4">
        <div className="relative flex h-32 w-32 items-center justify-center rounded-full border-2 border-[#1b162a] bg-white">
          <svg
            viewBox="0 0 124 124"
            className="h-full w-full -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="62"
              cy="62"
              r={radius}
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="8"
            />
            <motion.circle
              cx="62"
              cy="62"
              r={radius}
              fill="none"
              stroke={MODE_CONFIG[mode].stroke}
              strokeWidth="8"
              strokeLinecap="butt"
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
            <span className="font-pixel text-2xl font-bold tracking-tight text-[#1b162a] tabular-nums">
              {mins}:{secs}
            </span>
            <span className="font-pixel mt-0.5 text-[10px] font-bold uppercase text-slate-500">
              {isRunning ? 'Running' : secondsLeft === 0 ? 'Done' : 'Ready'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleRun}
            className="melo-btn font-pixel inline-flex items-center gap-1.5 bg-[#c4b5fd] px-4 py-1.5 text-xs font-bold text-[#1b162a]"
          >
            {isRunning ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{secondsLeft === 0 ? 'Restart' : 'Start'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset timer"
            className="melo-btn inline-flex h-8 w-8 items-center justify-center text-[#1b162a]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}
