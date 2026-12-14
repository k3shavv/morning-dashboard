import { Check, Moon, Pencil, Sun, Sunrise, Sunset } from 'lucide-react'
import { useEffect, useState } from 'react'
import { GlassCard } from './GlassCard'

interface GreetingCardProps {
  userName: string
  onUpdateName: (name: string) => void
  localDateKey: string
}

function getGreetingInfo(hour: number) {
  if (hour >= 4 && hour < 12) {
    return {
      label: 'Good morning',
      subtext: 'Start with clarity and one calm win.',
      Icon: Sunrise,
      accent: 'text-amber-300',
    }
  }
  if (hour >= 12 && hour < 17) {
    return {
      label: 'Good afternoon',
      subtext: 'Keep your momentum steady.',
      Icon: Sun,
      accent: 'text-sky-300',
    }
  }
  if (hour >= 17 && hour < 21) {
    return {
      label: 'Good evening',
      subtext: 'Wind down and close out the day.',
      Icon: Sunset,
      accent: 'text-indigo-300',
    }
  }
  return {
    label: 'Late night',
    subtext: 'Quiet hours — keep it light.',
    Icon: Moon,
    accent: 'text-violet-300',
  }
}

export function GreetingCard({
  userName,
  onUpdateName,
  localDateKey,
}: GreetingCardProps) {
  const [now, setNow] = useState(() => new Date())
  const [isEditingName, setIsEditingName] = useState(false)
  const [draftName, setDraftName] = useState(userName)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date())
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    setDraftName(userName)
  }, [userName])

  const { label, subtext, Icon, accent } = getGreetingInfo(now.getHours())

  const timeMain = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
  const [clockPart, periodPart] = timeMain.split(' ')
  const secondsPart = String(now.getSeconds()).padStart(2, '0')

  const formattedDate = now.toLocaleDateString([], {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  const commitName = () => {
    onUpdateName(draftName.trim())
    setIsEditingName(false)
  }

  return (
    <GlassCard className="col-span-full">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1 text-xs font-medium text-slate-300">
            <Icon className={`h-3.5 w-3.5 ${accent}`} aria-hidden="true" />
            <span>{formattedDate}</span>
            <span className="text-white/25" aria-hidden="true">
              •
            </span>
            <span className="text-slate-400" title={`Local day key: ${localDateKey}`}>
              Resets daily
            </span>
          </div>

          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {label}
              {userName && !isEditingName ? `, ${userName}` : ''}
            </h1>

            {isEditingName ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  commitName()
                }}
                className="inline-flex items-center gap-1.5"
              >
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  onBlur={commitName}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      setDraftName(userName)
                      setIsEditingName(false)
                    }
                  }}
                  placeholder="Your name"
                  aria-label="Your name"
                  maxLength={28}
                  autoFocus
                  className="w-36 rounded-lg border border-white/20 bg-white/[0.08] px-2.5 py-1 text-base font-medium text-white placeholder:text-slate-400 focus:border-indigo-400/60 focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Save name"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/10 text-emerald-300 transition hover:bg-white/15"
                >
                  <Check className="h-3.5 w-3.5" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setIsEditingName(true)}
                aria-label={userName ? 'Edit name' : 'Add your name'}
                className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs text-slate-400 transition hover:bg-white/[0.06] hover:text-slate-200"
              >
                <Pencil className="h-3 w-3" aria-hidden="true" />
                <span>{userName ? 'Edit' : 'Add name'}</span>
              </button>
            )}
          </div>

          <p className="text-sm text-slate-400">{subtext}</p>
        </div>

        <div className="flex items-baseline gap-2 self-start rounded-2xl border border-white/[0.07] bg-black/25 px-4 py-3 sm:self-center">
          <time
            dateTime={now.toISOString()}
            className="font-mono text-3xl font-semibold tracking-tight text-white tabular-nums sm:text-4xl"
          >
            {clockPart}
          </time>
          <div className="flex flex-col leading-none">
            <span className="font-mono text-xs font-medium text-slate-400 tabular-nums">
              :{secondsPart}
            </span>
            {periodPart && (
              <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-300/90">
                {periodPart}
              </span>
            )}
          </div>
        </div>
      </div>
    </GlassCard>
  )
}
