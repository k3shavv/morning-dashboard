import { Check, Moon, Pencil, Sun, Sunrise, Sunset } from 'lucide-react'
import { useEffect, useState } from 'react'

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
      accent: 'text-amber-600',
    }
  }
  if (hour >= 12 && hour < 17) {
    return {
      label: 'Good afternoon',
      subtext: 'Keep your momentum steady.',
      Icon: Sun,
      accent: 'text-sky-600',
    }
  }
  if (hour >= 17 && hour < 21) {
    return {
      label: 'Good evening',
      subtext: 'Wind down and close out the day.',
      Icon: Sunset,
      accent: 'text-violet-600',
    }
  }
  return {
    label: 'Late night',
    subtext: 'Quiet hours — keep it light.',
    Icon: Moon,
    accent: 'text-indigo-600',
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
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 border-2 border-[#1b162a] bg-[#fef08a] px-2.5 py-0.5 text-xs font-medium text-[#1b162a]">
          <Icon className={`h-3.5 w-3.5 ${accent}`} aria-hidden="true" />
          <span>{formattedDate}</span>
          <span className="text-[#1b162a]/40" aria-hidden="true">
            •
          </span>
          <span className="text-slate-700" title={`Local day key: ${localDateKey}`}>
            Resets daily
          </span>
        </div>

        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <h1 className="font-pixel text-xl font-bold tracking-tight text-[#1b162a] sm:text-2xl">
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
                className="melo-bevel-inset w-36 bg-white px-2 py-0.5 text-sm font-medium text-[#1b162a] placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Save name"
                className="melo-btn inline-flex h-7 w-7 items-center justify-center text-emerald-700"
              >
                <Check className="h-3.5 w-3.5" />
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setIsEditingName(true)}
              aria-label={userName ? 'Edit name' : 'Add your name'}
              className="melo-btn inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium text-[#1b162a]"
            >
              <Pencil className="h-3 w-3" aria-hidden="true" />
              <span>{userName ? 'Edit' : 'Add name'}</span>
            </button>
          )}
        </div>

        <p className="text-sm text-slate-600">{subtext}</p>
      </div>

      <div className="melo-bevel-inset flex items-baseline gap-2 self-start bg-[#1b162a] px-3.5 py-2.5 text-[#86efac] sm:self-center">
        <time
          dateTime={now.toISOString()}
          className="font-pixel text-2xl font-bold tracking-tight tabular-nums sm:text-3xl"
        >
          {clockPart}
        </time>
        <div className="flex flex-col leading-none">
          <span className="font-pixel text-xs text-[#86efac]/80 tabular-nums">
            :{secondsPart}
          </span>
          {periodPart && (
            <span className="font-pixel mt-0.5 text-[10px] font-bold uppercase text-[#fde047]">
              {periodPart}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
