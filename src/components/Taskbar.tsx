import { Monitor, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { WindowId, WindowsState } from '../lib/storage'
import { APP_WINDOWS } from './DesktopIcons'
import { getWindowPixelIcon, MeloLogoIcon } from './PixelIcons'
import { TaskbarCat } from './TaskbarCat'

interface TaskbarProps {
  windows: WindowsState
  completedTasks: number
  totalTasks: number
  crtEnabled: boolean
  soundEnabled: boolean
  onOpenWindow: (id: WindowId) => void
  onToggleWindow: (id: WindowId) => void
  onResetLayout: () => void
  onToggleCrt: () => void
  onToggleSound: () => void
}

export function Taskbar({
  windows,
  completedTasks,
  totalTasks,
  crtEnabled,
  soundEnabled,
  onOpenWindow,
  onToggleWindow,
  onResetLayout,
  onToggleCrt,
  onToggleSound,
}: TaskbarProps) {
  const [startOpen, setStartOpen] = useState(false)
  const [clockText, setClockText] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  )
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setClockText(
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      )
    }, 10_000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!startOpen) return
    const handlePointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setStartOpen(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setStartOpen(false)
    }
    window.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [startOpen])

  const openWindows = APP_WINDOWS.filter((app) => !windows[app.id].closed)
  const maxZ = Math.max(...Object.values(windows).map((w) => w.zIndex), 0)
  const taskPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  return (
    <footer className="fixed right-0 bottom-0 left-0 z-50 border-t-2 border-[#1b162a] bg-[#e6e0f5] px-2 py-1.5 shadow-[inset_0_2px_0_#ffffff]">
      <TaskbarCat />
      <div ref={menuRef} className="relative mx-auto flex max-w-[1440px] items-center gap-2">
        {/* Start Menu Popup */}
        {startOpen && (
          <div
            role="menu"
            aria-label="MeloOS Start Menu"
            className="melo-bevel absolute bottom-11 left-0 z-50 w-64 bg-[#f5f2fc] p-2 text-slate-900"
          >
            <div className="mb-2 flex items-center gap-2 border-b-2 border-[#1b162a] bg-[#a78bfa] px-2.5 py-1.5">
              <MeloLogoIcon className="h-4 w-4" />
              <span className="font-pixel text-xs font-bold text-[#1b162a]">
                MeloOS v1.0
              </span>
            </div>

            <div className="space-y-1">
              {APP_WINDOWS.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onOpenWindow(app.id)
                    setStartOpen(false)
                  }}
                  className="flex w-full items-center gap-2.5 px-2 py-1.5 text-left text-xs font-medium text-slate-900 transition hover:bg-[#ff85b3]/30"
                >
                  {getWindowPixelIcon(app.id, 'h-4 w-4 shrink-0')}
                  <span className="font-pixel">{app.title}</span>
                </button>
              ))}
            </div>

            <div className="mt-2 space-y-1 border-t-2 border-[#1b162a]/20 pt-2">
              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={crtEnabled}
                onClick={onToggleCrt}
                className="flex w-full items-center justify-between gap-2 px-2 py-1.5 text-left text-xs font-medium text-slate-800 transition hover:bg-[#a78bfa]/25"
              >
                <span className="flex items-center gap-2">
                  <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>CRT Scanlines</span>
                </span>
                <span className="font-pixel text-[10px] font-bold">
                  {crtEnabled ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={soundEnabled}
                onClick={onToggleSound}
                className="flex w-full items-center justify-between gap-2 px-2 py-1.5 text-left text-xs font-medium text-slate-800 transition hover:bg-[#fde047]/40"
              >
                <span className="flex items-center gap-2">
                  {soundEnabled ? (
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                  )}
                  <span>Click Sounds</span>
                </span>
                <span className="font-pixel text-[10px] font-bold">
                  {soundEnabled ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onResetLayout()
                  setStartOpen(false)
                }}
                className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-xs font-medium text-slate-700 transition hover:bg-[#7dd3fc]/30"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Window Layout</span>
              </button>
            </div>
          </div>
        )}

        {/* Start Button */}
        <button
          type="button"
          onClick={() => setStartOpen((prev) => !prev)}
          aria-expanded={startOpen}
          className={`melo-btn flex shrink-0 items-center gap-1.5 px-2.5 py-1 text-xs font-bold text-[#1b162a] ${
            startOpen ? '!bg-[#dcd4f2]' : ''
          }`}
        >
          <MeloLogoIcon className="h-4 w-4" />
          <span className="font-pixel">MeloOS</span>
        </button>

        {/* Window Pills */}
        <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto">
          {openWindows.map((app) => {
            const win = windows[app.id]
            const isActive = !win.minimized && win.zIndex === maxZ
            return (
              <button
                key={app.id}
                type="button"
                onClick={() => onToggleWindow(app.id)}
                className={`flex shrink-0 items-center gap-1.5 border-2 border-[#1b162a] px-2 py-1 text-xs transition ${
                  isActive
                    ? 'bg-white font-bold text-[#1b162a] shadow-[inset_2px_2px_0_#a39bb8]'
                    : 'bg-[#ede8f8] text-slate-700 shadow-[inset_2px_2px_0_#ffffff,inset_-2px_-2px_0_#a39bb8] hover:bg-white/80'
                }`}
              >
                {getWindowPixelIcon(app.id, 'h-3.5 w-3.5 shrink-0')}
                <span className="font-pixel hidden sm:inline">{app.shortLabel}</span>
              </button>
            )
          })}
        </div>

        {/* Task Progress + Clock Tray */}
        <div className="melo-bevel-inset flex shrink-0 items-center gap-2.5 bg-[#dcd5ee] px-2.5 py-1 text-xs text-[#1b162a]">
          <div
            className="hidden items-center gap-1.5 sm:flex"
            title={`Tasks completed: ${completedTasks}/${totalTasks}`}
          >
            <span className="font-pixel text-[11px] font-bold">
              {completedTasks}/{totalTasks}
            </span>
            <div className="h-2.5 w-14 border border-[#1b162a] bg-white">
              <div
                className="h-full bg-[#4ade80] transition-all"
                style={{ width: `${taskPct}%` }}
              />
            </div>
          </div>

          <span className="hidden h-3.5 w-px bg-[#1b162a]/30 sm:inline-block" />

          <time className="font-pixel text-[11px] font-bold tabular-nums">
            {clockText}
          </time>
        </div>
      </div>
    </footer>
  )
}
