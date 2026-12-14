import { Check, Plus, Trash2 } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import type { TimelineBlock } from '../lib/storage'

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

  const nextIndex = blocks.findIndex((b) => b.time >= nowKey)
  const nowInsertIndex = nextIndex === -1 ? blocks.length : nextIndex

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-slate-600">Your rhythm for today</p>

        <button
          type="button"
          onClick={() => setIsAdding((prev) => !prev)}
          aria-expanded={isAdding}
          className="melo-btn font-pixel inline-flex items-center gap-1 px-2 py-0.5 text-xs font-bold text-[#1b162a]"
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
            transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
            className="mb-3 overflow-hidden"
          >
            <div className="melo-bevel-inset flex flex-col gap-2 bg-[#ebe6f7] p-2.5 sm:flex-row sm:items-center">
              <input
                type="time"
                value={draftTime}
                onChange={(e) => setDraftTime(e.target.value)}
                aria-label="Block time"
                className="border-2 border-[#1b162a] bg-white px-2 py-1 font-mono text-xs text-slate-900 focus:outline-none"
              />
              <input
                type="text"
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                placeholder="Time block title…"
                aria-label="Block title"
                maxLength={80}
                autoFocus
                className="min-w-0 flex-1 border-2 border-[#1b162a] bg-white px-2 py-1 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!draftTitle.trim()}
                className="melo-btn font-pixel bg-[#7dd3fc] px-3 py-1 text-xs font-bold text-[#1b162a] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Add
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {blocks.length === 0 ? (
        <div className="border-2 border-dashed border-[#1b162a]/30 bg-white/60 px-4 py-5 text-center text-xs text-slate-600">
          No blocks scheduled yet. Click <span className="font-bold">Add</span> to map your day.
        </div>
      ) : (
        <div className="relative pl-5">
          <div
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-[7px] w-0.5 bg-[#1b162a]/25"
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
                        <span className="h-2.5 w-2.5 border border-[#1b162a] bg-[#ff6b9d]" />
                      </span>
                      <span className="font-pixel text-[11px] font-bold uppercase text-[#be185d]">
                        Now · {formatTimeDisplay(nowKey)}
                      </span>
                      <span className="h-0.5 flex-1 bg-[#ff6b9d]/50" />
                    </div>
                  )}

                  <div
                    className={`group/item relative flex items-center gap-2.5 border-2 border-[#1b162a] px-2.5 py-1.5 transition-colors ${
                      block.completed
                        ? 'bg-[#dcfce7]'
                        : isPast
                          ? 'bg-slate-100 text-slate-600'
                          : 'bg-white'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onToggle(block.id)}
                      aria-label={`Mark "${block.title}" as ${block.completed ? 'incomplete' : 'complete'}`}
                      aria-pressed={block.completed}
                      className={`absolute -left-5 flex h-3.5 w-3.5 items-center justify-center border-2 border-[#1b162a] transition-colors ${
                        block.completed
                          ? 'bg-[#4ade80] text-[#1b162a]'
                          : isPast
                            ? 'bg-slate-300'
                            : 'bg-[#7dd3fc]'
                      }`}
                    >
                      {block.completed && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                    </button>

                    <span className="w-16 shrink-0 font-mono text-xs font-semibold text-slate-600 tabular-nums">
                      {formatTimeDisplay(block.time)}
                    </span>

                    <button
                      type="button"
                      onClick={() => onToggle(block.id)}
                      className={`min-w-0 flex-1 truncate text-left text-sm font-medium ${
                        block.completed
                          ? 'text-slate-500 line-through decoration-emerald-600'
                          : 'text-slate-900'
                      }`}
                    >
                      {block.title}
                    </button>

                    <button
                      type="button"
                      onClick={() => onRemove(block.id)}
                      aria-label={`Remove "${block.title}"`}
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center text-slate-400 transition hover:bg-rose-100 hover:text-rose-700"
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
                  <span className="h-2.5 w-2.5 border border-[#1b162a] bg-[#ff6b9d]" />
                </span>
                <span className="font-pixel text-[11px] font-bold uppercase text-[#be185d]">
                  Now · {formatTimeDisplay(nowKey)}
                </span>
                <span className="h-0.5 flex-1 bg-[#ff6b9d]/50" />
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  )
}
