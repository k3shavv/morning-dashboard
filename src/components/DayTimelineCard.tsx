import { CalendarClock, Check, Plus, Trash2 } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import type { TimelineBlock } from '../lib/storage'
import { GlassCard } from './GlassCard'

interface DayTimelineCardProps {
  blocks: TimelineBlock[]
  onAdd: (time: string, title: string) => void
  onToggle: (id: string) => void
  onRemove: (id: string) => void
}

function getCurrentTimeKey(): string {
  const now = new Date()
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
}

function formatTimeDisplay(time24: string): string {
  const [hStr, mStr] = time24.split(':')
  const h = Number(hStr)
  const m = Number(mStr)
  if (Number.isNaN(h) || Number.isNaN(m)) return time24
  const period = h >= 12 ? 'PM' : 'AM'
  const hour12 = h % 12 === 0 ? 12 : h % 12
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`
}

export function DayTimelineCard({
  blocks,
  onAdd,
  onToggle,
  onRemove,
}: DayTimelineCardProps) {
  const shouldReduceMotion = useReducedMotion()
  const [nowKey, setNowKey] = useState(() => getCurrentTimeKey())
  const [isAdding, setIsAdding] = useState(false)
  const [draftTime, setDraftTime] = useState('10:00')
  const [draftTitle, setDraftTitle] = useState('')

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNowKey(getCurrentTimeKey())
    }, 30_000)
    return () => window.clearInterval(interval)
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!draftTitle.trim()) return
    onAdd(draftTime, draftTitle)
    setDraftTitle('')
    setIsAdding(false)
  }

  // Index of first block at or after current local time
  const nextIndex = blocks.findIndex((b) => b.time >= nowKey)
  const nowInsertIndex = nextIndex === -1 ? blocks.length : nextIndex

  return (
    <GlassCard className="lg:col-span-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-teal-400/20 bg-teal-500/15 text-teal-300">
            <CalendarClock className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-white">Day Timeline</h2>
            <p className="text-xs text-slate-400">Your rhythm for today</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsAdding((prev) => !prev)}
          aria-expanded={isAdding}
          className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:border-teal-400/40 hover:bg-teal-500/15 hover:text-teal-200"
        >
          <Plus
            className={`h-3.5 w-3.5 transition-transform ${isAdding ? 'rotate-45' : ''}`}
            aria-hidden="true"
          />
          <span>{isAdding ? 'Close' : 'Add'}</span>
        </button>
      </div>

      <AnimatePresence initial={false}>
        {isAdding && (
          <motion.form
            onSubmit={handleSubmit}
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.22 }}
            className="mb-4 overflow-hidden"
          >
            <div className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-3 sm:flex-row sm:items-center">
              <input
                type="time"
                value={draftTime}
                onChange={(e) => setDraftTime(e.target.value)}
                aria-label="Block time"
                className="rounded-lg border border-white/15 bg-black/30 px-2.5 py-1.5 font-mono text-xs text-slate-100 focus:border-teal-400/60 focus:outline-none"
              />
              <input
                type="text"
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                placeholder="Time block title…"
                aria-label="Block title"
                maxLength={80}
                autoFocus
                className="min-w-0 flex-1 rounded-lg border border-white/15 bg-black/30 px-2.5 py-1.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-teal-400/60 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!draftTitle.trim()}
                className="rounded-lg bg-teal-500/25 px-3 py-1.5 text-xs font-semibold text-teal-200 transition hover:bg-teal-500/35 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Add
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {blocks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 px-4 py-6 text-center text-xs text-slate-400">
          No blocks scheduled yet. Tap <span className="text-teal-300">Add</span> to map your day.
        </div>
      ) : (
        <div className="relative pl-5">
          {/* Vertical timeline rail */}
          <div
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-[7px] w-px bg-gradient-to-b from-teal-400/40 via-white/15 to-transparent"
          />

          <ul className="space-y-2">
            {blocks.map((block, index) => {
              const showNowBefore = index === nowInsertIndex
              const isPast = block.time < nowKey

              return (
                <li key={block.id} className="space-y-2">
                  {showNowBefore && (
                    <div className="relative flex items-center gap-2 py-0.5">
                      <span
                        aria-hidden="true"
                        className="absolute -left-5 flex h-3.5 w-3.5 items-center justify-center"
                      >
                        <span className="h-2 w-2 rounded-full bg-teal-400 shadow-[0_0_10px_rgba(45,212,191,0.9)]" />
                      </span>
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-teal-300">
                        Now · {formatTimeDisplay(nowKey)}
                      </span>
                      <span className="h-px flex-1 bg-teal-400/30" />
                    </div>
                  )}

                  <div
                    className={`group/item relative flex items-center gap-3 rounded-2xl border px-3 py-2 transition-colors ${
                      block.completed
                        ? 'border-emerald-500/20 bg-emerald-500/[0.05]'
                        : isPast
                          ? 'border-white/[0.05] bg-white/[0.015]'
                          : 'border-white/[0.07] bg-white/[0.03] hover:border-white/[0.13]'
                    }`}
                  >
                    {/* Timeline node */}
                    <button
                      type="button"
                      onClick={() => onToggle(block.id)}
                      aria-label={`Mark "${block.title}" as ${block.completed ? 'incomplete' : 'complete'}`}
                      aria-pressed={block.completed}
                      className={`absolute -left-5 flex h-3.5 w-3.5 items-center justify-center rounded-full border transition-colors ${
                        block.completed
                          ? 'border-emerald-400 bg-emerald-400 text-slate-950'
                          : isPast
                            ? 'border-slate-500 bg-[#0b101b]'
                            : 'border-teal-300/70 bg-[#0b101b] hover:border-teal-300'
                      }`}
                    >
                      {block.completed && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                    </button>

                    <span className="w-16 shrink-0 font-mono text-xs text-slate-400 tabular-nums">
                      {formatTimeDisplay(block.time)}
                    </span>

                    <button
                      type="button"
                      onClick={() => onToggle(block.id)}
                      className={`min-w-0 flex-1 truncate text-left text-sm transition-colors ${
                        block.completed
                          ? 'text-slate-400 line-through decoration-emerald-400/50'
                          : 'text-slate-100'
                      }`}
                    >
                      {block.title}
                    </button>

                    <button
                      type="button"
                      onClick={() => onRemove(block.id)}
                      aria-label={`Remove "${block.title}"`}
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-slate-500 opacity-70 transition hover:bg-white/[0.08] hover:text-rose-300 sm:opacity-0 sm:group-hover/item:opacity-100 sm:focus-visible:opacity-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              )
            })}

            {nowInsertIndex === blocks.length && (
              <li className="relative flex items-center gap-2 pt-1">
                <span
                  aria-hidden="true"
                  className="absolute -left-5 flex h-3.5 w-3.5 items-center justify-center"
                >
                  <span className="h-2 w-2 rounded-full bg-teal-400 shadow-[0_0_10px_rgba(45,212,191,0.9)]" />
                </span>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-teal-300">
                  Now · {formatTimeDisplay(nowKey)}
                </span>
                <span className="h-px flex-1 bg-teal-400/30" />
              </li>
            )}
          </ul>
        </div>
      )}
    </GlassCard>
  )
}
