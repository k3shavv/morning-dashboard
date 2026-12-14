import { ListChecks, Plus, X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import type { TopTask } from '../lib/storage'
import { GlassCard } from './GlassCard'

interface TopTasksCardProps {
  tasks: TopTask[]
  onUpdateText: (id: string, text: string) => void
  onToggle: (id: string) => void
  onClear: (id: string) => void
  onAdd: () => void
}

const BURST_PARTICLES = [
  { angle: 0, color: 'bg-emerald-300' },
  { angle: 60, color: 'bg-teal-300' },
  { angle: 120, color: 'bg-indigo-300' },
  { angle: 180, color: 'bg-emerald-400' },
  { angle: 240, color: 'bg-sky-300' },
  { angle: 300, color: 'bg-teal-200' },
]

interface CheckmarkBurstButtonProps {
  completed: boolean
  disabled: boolean
  label: string
  onToggle: () => void
}

function CheckmarkBurstButton({
  completed,
  disabled,
  label,
  onToggle,
}: CheckmarkBurstButtonProps) {
  const shouldReduceMotion = useReducedMotion()
  const [burstId, setBurstId] = useState(0)

  const handleClick = () => {
    if (disabled) return
    if (!completed && !shouldReduceMotion) {
      setBurstId((prev) => prev + 1)
    }
    onToggle()
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={completed}
      className={`relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
        disabled
          ? 'cursor-not-allowed border-white/10 bg-white/[0.02] opacity-40'
          : completed
            ? 'border-emerald-400/70 bg-emerald-500/25 text-emerald-200'
            : 'border-white/25 bg-white/[0.04] hover:border-indigo-300/60 hover:bg-white/[0.08]'
      }`}
    >
      {/* Radial ring + particle burst on completion */}
      <AnimatePresence>
        {burstId > 0 && completed && !shouldReduceMotion && (
          <motion.span
            key={burstId}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <motion.span
              initial={{ scale: 0.6, opacity: 0.9 }}
              animate={{ scale: 2.1, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="absolute inset-0 rounded-full border border-emerald-300/80"
            />
            {BURST_PARTICLES.map(({ angle, color }) => {
              const rad = (angle * Math.PI) / 180
              const x = Math.cos(rad) * 18
              const y = Math.sin(rad) * 18
              return (
                <motion.span
                  key={angle}
                  initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                  animate={{ x, y, scale: 0, opacity: 0 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className={`absolute h-1.5 w-1.5 rounded-full ${color}`}
                />
              )
            })}
          </motion.span>
        )}
      </AnimatePresence>

      {/* Animated SVG checkmark */}
      <svg
        viewBox="0 0 16 16"
        className="h-3.5 w-3.5 overflow-visible"
        fill="none"
        aria-hidden="true"
      >
        {completed && (
          <motion.path
            d="M3.5 8.5L6.5 11.5L12.5 4.5"
            stroke="currentColor"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.24, ease: 'easeOut' }}
          />
        )}
      </svg>
    </button>
  )
}

export function TopTasksCard({
  tasks,
  onUpdateText,
  onToggle,
  onClear,
  onAdd,
}: TopTasksCardProps) {
  const completedCount = tasks.filter((t) => t.completed && t.text.trim().length > 0).length
  const totalPopulated = tasks.filter((t) => t.text.trim().length > 0).length
  const allDone = totalPopulated > 0 && completedCount === totalPopulated

  return (
    <GlassCard className="lg:col-span-7">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-500/15 text-indigo-300">
            <ListChecks className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-white">Top 3 Tasks</h2>
            <p className="text-xs text-slate-400">
              Your key priorities for today
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-1 font-mono text-xs font-medium tabular-nums transition-colors ${
              allDone
                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                : 'border-white/[0.08] bg-white/[0.04] text-slate-300'
            }`}
          >
            {completedCount}/{Math.max(tasks.length, 3)}
          </span>
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:border-indigo-400/40 hover:bg-indigo-500/15 hover:text-indigo-200"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add</span>
          </button>
        </div>
      </div>

      <ul className="space-y-2.5">
        {tasks.map((task, idx) => {
          const hasText = task.text.trim().length > 0
          return (
            <li
              key={task.id}
              className={`group/row flex items-center gap-3 rounded-2xl border px-3.5 py-2.5 transition-colors ${
                task.completed && hasText
                  ? 'border-emerald-500/20 bg-emerald-500/[0.06]'
                  : 'border-white/[0.07] bg-white/[0.025] focus-within:border-indigo-400/40 focus-within:bg-white/[0.04]'
              }`}
            >
              <CheckmarkBurstButton
                completed={task.completed && hasText}
                disabled={!hasText}
                label={
                  hasText
                    ? `Mark "${task.text}" as ${task.completed ? 'incomplete' : 'complete'}`
                    : `Priority ${idx + 1} is empty`
                }
                onToggle={() => onToggle(task.id)}
              />

              <span className="font-mono text-xs font-medium text-slate-500 select-none">
                0{idx + 1}
              </span>

              <input
                type="text"
                value={task.text}
                onChange={(e) => onUpdateText(task.id, e.target.value)}
                placeholder={`Priority #${idx + 1}…`}
                aria-label={`Priority ${idx + 1}`}
                maxLength={100}
                className={`min-w-0 flex-1 bg-transparent text-sm placeholder:text-slate-500 focus:outline-none ${
                  task.completed && hasText
                    ? 'text-slate-400 line-through decoration-emerald-400/50'
                    : 'text-slate-100'
                }`}
              />

              {(hasText || tasks.length > 1) && (
                <button
                  type="button"
                  onClick={() => onClear(task.id)}
                  aria-label={`Remove priority ${idx + 1}`}
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-slate-500 opacity-70 transition hover:bg-white/[0.08] hover:text-rose-300 sm:opacity-0 sm:group-hover/row:opacity-100 sm:focus-visible:opacity-100"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </GlassCard>
  )
}
