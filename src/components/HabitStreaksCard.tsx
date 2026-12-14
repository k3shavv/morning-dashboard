import { Check, Flame, Plus, Trash2 } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useMemo, useState } from 'react'
import { getLocalDateKey, type HabitItem } from '../lib/storage'
import { GlassCard } from './GlassCard'

interface HabitStreaksCardProps {
  habits: HabitItem[]
  localDateKey: string
  onToggleToday: (id: string) => void
  onAdd: (name: string) => void
  onRemove: (id: string) => void
}

function getLast7Days(anchorDateKey: string): Array<{ key: string; shortLabel: string }> {
  const [y, m, d] = anchorDateKey.split('-').map(Number)
  const anchor = new Date(y, (m || 1) - 1, d || 1)
  const days: Array<{ key: string; shortLabel: string }> = []

  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date(anchor)
    date.setDate(anchor.getDate() - offset)
    days.push({
      key: getLocalDateKey(date),
      shortLabel: date.toLocaleDateString([], { weekday: 'narrow' }),
    })
  }
  return days
}

function computeCurrentStreak(completedDates: string[], todayKey: string): number {
  const dateSet = new Set(completedDates)
  const [y, m, d] = todayKey.split('-').map(Number)
  const cursor = new Date(y, (m || 1) - 1, d || 1)

  if (!dateSet.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1)
    if (!dateSet.has(getLocalDateKey(cursor))) {
      return 0
    }
  }

  let streak = 0
  while (dateSet.has(getLocalDateKey(cursor))) {
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

export function HabitStreaksCard({
  habits,
  localDateKey,
  onToggleToday,
  onAdd,
  onRemove,
}: HabitStreaksCardProps) {
  const shouldReduceMotion = useReducedMotion()
  const [isAdding, setIsAdding] = useState(false)
  const [draftName, setDraftName] = useState('')

  const last7Days = useMemo(() => getLast7Days(localDateKey), [localDateKey])

  const completedTodayCount = habits.filter((h) =>
    h.completedDates.includes(localDateKey),
  ).length

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!draftName.trim()) return
    onAdd(draftName)
    setDraftName('')
    setIsAdding(false)
  }

  return (
    <GlassCard className="lg:col-span-7">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/20 bg-amber-500/15 text-amber-300">
            <Flame className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-white">Habit Streaks</h2>
            <p className="text-xs text-slate-400">
              {completedTodayCount}/{habits.length} checked in today
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsAdding((prev) => !prev)}
          aria-expanded={isAdding}
          className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:border-amber-400/40 hover:bg-amber-500/15 hover:text-amber-200"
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
            <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-3">
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder="New daily habit…"
                aria-label="New habit name"
                maxLength={50}
                autoFocus
                className="min-w-0 flex-1 rounded-lg border border-white/15 bg-black/30 px-2.5 py-1.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-400/60 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!draftName.trim()}
                className="rounded-lg bg-amber-500/25 px-3 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/35 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Add
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {habits.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 px-4 py-6 text-center text-xs text-slate-400">
          No habits tracked yet. Tap <span className="text-amber-300">Add</span> to start a streak.
        </div>
      ) : (
        <ul className="space-y-2.5">
          {habits.map((habit) => {
            const doneToday = habit.completedDates.includes(localDateKey)
            const streak = computeCurrentStreak(habit.completedDates, localDateKey)
            const completedSet = new Set(habit.completedDates)

            return (
              <li
                key={habit.id}
                className={`group/habit flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 transition-colors ${
                  doneToday
                    ? 'border-amber-400/25 bg-amber-500/[0.06]'
                    : 'border-white/[0.07] bg-white/[0.025] hover:border-white/[0.13]'
                }`}
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleToday(habit.id)}
                    aria-label={`Check in "${habit.name}" for today`}
                    aria-pressed={doneToday}
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                      doneToday
                        ? 'border-amber-400/70 bg-amber-400 text-slate-950'
                        : 'border-white/25 bg-white/[0.04] hover:border-amber-300/60 hover:bg-white/[0.08]'
                    }`}
                  >
                    {doneToday && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                  </button>

                  <span
                    className={`truncate text-sm font-medium ${
                      doneToday ? 'text-white' : 'text-slate-200'
                    }`}
                  >
                    {habit.name}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  {/* 7-day history dots */}
                  <div
                    className="flex items-center gap-1"
                    aria-label="Last 7 days"
                  >
                    {last7Days.map((day) => {
                      const active = completedSet.has(day.key)
                      const isToday = day.key === localDateKey
                      return (
                        <span
                          key={day.key}
                          title={`${day.key}${active ? ' ✓' : ''}`}
                          className={`flex h-5 w-4 items-center justify-center rounded text-[10px] font-medium transition-colors ${
                            active
                              ? 'bg-amber-400/25 text-amber-200 ring-1 ring-amber-400/40'
                              : isToday
                                ? 'bg-white/[0.06] text-slate-300 ring-1 ring-white/15'
                                : 'bg-white/[0.03] text-slate-500'
                          }`}
                        >
                          {day.shortLabel}
                        </span>
                      )
                    })}
                  </div>

                  <span
                    className={`inline-flex min-w-[3.2rem] items-center justify-center gap-1 rounded-full border px-2 py-0.5 font-mono text-xs font-semibold tabular-nums ${
                      streak > 0
                        ? 'border-amber-400/35 bg-amber-500/15 text-amber-300'
                        : 'border-white/[0.08] bg-white/[0.03] text-slate-400'
                    }`}
                  >
                    <Flame className="h-3 w-3" aria-hidden="true" />
                    {streak}d
                  </span>

                  <button
                    type="button"
                    onClick={() => onRemove(habit.id)}
                    aria-label={`Remove habit "${habit.name}"`}
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-slate-500 opacity-70 transition hover:bg-white/[0.08] hover:text-rose-300 sm:opacity-0 sm:group-hover/habit:opacity-100 sm:focus-visible:opacity-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </GlassCard>
  )
}
