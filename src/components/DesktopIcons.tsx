import type { WindowId, WindowsState } from '../lib/storage'
import { getWindowPixelIcon } from './PixelIcons'

export interface AppWindowMeta {
  id: WindowId
  title: string
  shortLabel: string
  titleBarClass: string
}

export const APP_WINDOWS: AppWindowMeta[] = [
  {
    id: 'greeting',
    title: 'Greeting.exe',
    shortLabel: 'Greeting',
    titleBarClass: 'bg-[#fde047]', // sunshine yellow
  },
  {
    id: 'tasks',
    title: 'TopTasks.exe',
    shortLabel: 'Tasks',
    titleBarClass: 'bg-[#ff85b3]', // bubblegum pink
  },
  {
    id: 'timeline',
    title: 'DayTimeline.exe',
    shortLabel: 'Timeline',
    titleBarClass: 'bg-[#7dd3fc]', // sky blue
  },
  {
    id: 'habits',
    title: 'HabitStreaks.exe',
    shortLabel: 'Habits',
    titleBarClass: 'bg-[#86efac]', // candy mint
  },
  {
    id: 'focus',
    title: 'FocusTimer.exe',
    shortLabel: 'Focus',
    titleBarClass: 'bg-[#c4b5fd]', // lavender
  },
]

interface DesktopIconsProps {
  windows: WindowsState
  onOpenWindow: (id: WindowId) => void
}

export function DesktopIcons({ windows, onOpenWindow }: DesktopIconsProps) {
  return (
    <nav
      aria-label="Desktop shortcuts"
      className="mb-3 flex flex-wrap items-center gap-2 md:fixed md:top-4 md:left-4 md:z-10 md:mb-0 md:w-20 md:flex-col md:items-stretch md:gap-3"
    >
      {APP_WINDOWS.map((app) => {
        const win = windows[app.id]
        const isClosedOrMin = win.closed || win.minimized

        return (
          <button
            key={app.id}
            type="button"
            onClick={() => onOpenWindow(app.id)}
            title={`Open ${app.title}`}
            className="group flex flex-col items-center gap-1 rounded p-1.5 text-center transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white"
          >
            <span
              className={`melo-bevel-sm flex h-10 w-10 items-center justify-center bg-[#f5f2fc] transition group-hover:-translate-y-0.5 ${
                isClosedOrMin ? 'opacity-85' : ''
              }`}
            >
              {getWindowPixelIcon(app.id, 'h-6 w-6')}
            </span>
            <span className="font-pixel rounded bg-[#141122]/75 px-1.5 py-0.5 text-[10px] leading-tight text-white shadow-sm">
              {app.shortLabel}
            </span>
          </button>
        )
      })}
    </nav>
  )
}
