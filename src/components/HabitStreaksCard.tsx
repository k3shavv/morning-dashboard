import { Check, Flame, Plus, Trash2 } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useMemo, useState } from 'react'
import { getLocalDateKey, type HabitItem } from '../lib/storage'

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
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-slate-600">
          {completedTodayCount}/{habits.length} checked in today
        </p>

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
            <div className="melo-bevel-inset flex items-center gap-2 bg-[#ebe6f7] p-2.5">
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder="New daily habit…"
                aria-label="New habit name"
                maxLength={50}
                autoFocus
                className="min-w-0 flex-1 border-2 border-[#1b162a] bg-white px-2 py-1 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!draftName.trim()}
                className="melo-btn font-pixel bg-[#86efac] px-3 py-1 text-xs font-bold text-[#1b162a] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Add
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {habits.length === 0 ? (
        <div className="border-2 border-dashed border-[#1b162a]/30 bg-white/60 px-4 py-5 text-center text-xs text-slate-600">
          No habits tracked yet. Click <span className="font-bold">Add</span> to start a streak.
        </div>
      ) : (
        <ul className="space-y-2">
          {habits.map((habit) => {
            const doneToday = habit.completedDates.includes(localDateKey)
            const streak = computeCurrentStreak(habit.completedDates, localDateKey)
            const completedSet = new Set(habit.completedDates)

            return (
              <li
                key={habit.id}
                className={`group/habit flex flex-wrap items-center justify-between gap-2 border-2 border-[#1b162a] px-2.5 py-2 transition-colors ${
                  doneToday ? 'bg-[#fef9c3]' : 'bg-white'
                }`}
              >
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onToggleToday(habit.id)}
                    aria-label={`Check in "${habit.name}" for today`}
                    aria-pressed={doneToday}
                    className={`flex h-6 w-6 shrink-0 items-center justify-center border-2 border-[#1b162a] transition-colors ${
                      doneToday
                        ? 'bg-[#fde047] text-[#1b162a]'
                        : 'bg-white hover:bg-[#fef08a]'
                    }`}
                  >
                    {doneToday && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                  </button>

                  <span className="truncate text-sm font-medium text-slate-900">
                    {habit.name}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-0.5" aria-label="Last 7 days">
                    {last7Days.map((day) => {
                      const active = completedSet.has(day.key)
                      const isToday = day.key === localDateKey
                      return (
                        <span
                          key={day.key}
                          title={`${day.key}${active ? ' ✓' : ''}`}
                          className={`font-pixel flex h-5 w-4 items-center justify-center border text-[10px] font-bold ${
                            active
                              ? 'border-[#1b162a] bg-[#86efac] text-[#1b162a]'
                              : isToday
                                ? 'border-[#1b162a] bg-white text-slate-800'
                                : 'border-slate-300 bg-slate-100 text-slate-400'
                          }`}
                        >
                          {day.shortLabel}
                        </span>
                      )
                    })}
                  </div>

                  <span
                    className={`font-pixel inline-flex min-w-[3rem] items-center justify-center gap-1 border-2 border-[#1b162a] px-1.5 py-0.5 text-xs font-bold tabular-nums ${
                      streak > 0
                        ? 'bg-[#fdba74] text-[#1b162a]'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    <Flame className="h-3 w-3" aria-hidden="true" />
                    {streak}d
                  </span>

                  <button
                    type="button"
                    onClick={() => onRemove(habit.id)}
                    aria-label={`Remove habit "${habit.name}"`}
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center text-slate-400 transition hover:bg-rose-100 hover:text-rose-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
