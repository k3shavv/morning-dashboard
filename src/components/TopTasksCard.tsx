import { Plus, X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import type { TopTask } from '../lib/storage'

interface TopTasksCardProps {
  tasks: TopTask[]
  onUpdateText: (id: string, text: string) => void
  onToggle: (id: string) => void
  onClear: (id: string) => void
  onAdd: () => void
}

const BURST_PARTICLES = [
  { angle: 0, color: 'bg-emerald-500' },
  { angle: 60, color: 'bg-pink-500' },
  { angle: 120, color: 'bg-sky-500' },
  { angle: 180, color: 'bg-amber-400' },
  { angle: 240, color: 'bg-violet-500' },
  { angle: 300, color: 'bg-teal-400' },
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
      className={`relative flex h-6 w-6 shrink-0 items-center justify-center border-2 border-[#1b162a] transition-colors ${
        disabled
          ? 'cursor-not-allowed bg-slate-200 opacity-45'
          : completed
            ? 'bg-[#4ade80] text-[#1b162a]'
            : 'bg-white hover:bg-[#fef08a]'
      }`}
    >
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
              className="absolute inset-0 border-2 border-[#1b162a]"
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
                  className={`absolute h-1.5 w-1.5 ${color}`}
                />
              )
            })}
          </motion.span>
        )}
      </AnimatePresence>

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
            strokeWidth={2.5}
            strokeLinecap="square"
            strokeLinejoin="miter"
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
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-slate-600">
          Your key priorities for today
        </p>

        <div className="flex items-center gap-2">
          <span
            className={`font-pixel border-2 border-[#1b162a] px-2 py-0.5 text-xs font-bold tabular-nums ${
              allDone ? 'bg-[#4ade80] text-[#1b162a]' : 'bg-white text-[#1b162a]'
            }`}
          >
            {completedCount}/{Math.max(tasks.length, 3)}
          </span>
          <button
            type="button"
            onClick={onAdd}
            className="melo-btn font-pixel inline-flex items-center gap-1 px-2 py-0.5 text-xs font-bold text-[#1b162a]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add</span>
          </button>
        </div>
      </div>

      <ul className="space-y-2">
        {tasks.map((task, idx) => {
          const hasText = task.text.trim().length > 0
          return (
            <li
              key={task.id}
              className={`group/row flex items-center gap-2.5 border-2 border-[#1b162a] px-2.5 py-2 transition-colors ${
                task.completed && hasText
                  ? 'bg-[#dcfce7]'
                  : 'bg-white focus-within:bg-[#fffbeb]'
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

              <span className="font-pixel text-xs font-bold text-slate-400 select-none">
                0{idx + 1}
              </span>

              <input
                type="text"
                value={task.text}
                onChange={(e) => onUpdateText(task.id, e.target.value)}
                placeholder={`Priority #${idx + 1}…`}
                aria-label={`Priority ${idx + 1}`}
                maxLength={100}
                className={`min-w-0 flex-1 bg-transparent text-sm font-medium placeholder:text-slate-400 focus:outline-none ${
                  task.completed && hasText
                    ? 'text-slate-500 line-through decoration-emerald-600'
                    : 'text-slate-900'
                }`}
              />

              {(hasText || tasks.length > 1) && (
                <button
                  type="button"
                  onClick={() => onClear(task.id)}
                  aria-label={`Remove priority ${idx + 1}`}
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center text-slate-400 transition hover:bg-rose-100 hover:text-rose-700"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
