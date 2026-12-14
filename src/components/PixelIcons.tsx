import type { WindowId } from '../lib/storage'

interface IconProps {
  className?: string
}

export function MeloLogoIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <rect x="5" y="1" width="6" height="2" fill="#ff6b9d" />
      <rect x="3" y="3" width="10" height="3" fill="#ff9ebb" />
      <rect x="2" y="6" width="12" height="4" fill="#a78bfa" />
      <rect x="4" y="10" width="8" height="3" fill="#38bdf8" />
      <rect x="6" y="13" width="4" height="2" fill="#4ade80" />
      <rect x="5" y="4" width="2" height="2" fill="#ffffff" />
    </svg>
  )
}

export function PixelGreetingIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <rect x="7" y="1" width="2" height="2" fill="#facc15" />
      <rect x="7" y="13" width="2" height="2" fill="#facc15" />
      <rect x="1" y="7" width="2" height="2" fill="#facc15" />
      <rect x="13" y="7" width="2" height="2" fill="#facc15" />
      <rect x="3" y="3" width="2" height="2" fill="#fb923c" />
      <rect x="11" y="3" width="2" height="2" fill="#fb923c" />
      <rect x="3" y="11" width="2" height="2" fill="#fb923c" />
      <rect x="11" y="11" width="2" height="2" fill="#fb923c" />
      <rect x="5" y="5" width="6" height="6" fill="#fde047" />
      <rect x="6" y="6" width="2" height="2" fill="#ffffff" />
    </svg>
  )
}

export function PixelTasksIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <rect x="2" y="2" width="12" height="12" fill="#1b162a" />
      <rect x="3" y="3" width="10" height="10" fill="#ffffff" />
      <rect x="4" y="5" width="2" height="2" fill="#4ade80" />
      <rect x="7" y="5" width="5" height="2" fill="#1b162a" />
      <rect x="4" y="8" width="2" height="2" fill="#ff6b9d" />
      <rect x="7" y="8" width="5" height="2" fill="#1b162a" />
      <rect x="4" y="11" width="2" height="1" fill="#38bdf8" />
      <rect x="7" y="11" width="4" height="1" fill="#1b162a" />
    </svg>
  )
}

export function PixelTimelineIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <rect x="2" y="2" width="12" height="12" fill="#1b162a" />
      <rect x="3" y="3" width="10" height="3" fill="#38bdf8" />
      <rect x="3" y="6" width="10" height="7" fill="#ffffff" />
      <rect x="5" y="7" width="2" height="2" fill="#ff6b9d" />
      <rect x="8" y="7" width="4" height="2" fill="#1b162a" />
      <rect x="5" y="10" width="2" height="2" fill="#4ade80" />
      <rect x="8" y="10" width="3" height="2" fill="#1b162a" />
    </svg>
  )
}

export function PixelHabitsIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <rect x="7" y="1" width="2" height="2" fill="#fb923c" />
      <rect x="6" y="3" width="4" height="2" fill="#fb923c" />
      <rect x="4" y="5" width="8" height="4" fill="#f97316" />
      <rect x="3" y="9" width="10" height="4" fill="#ef4444" />
      <rect x="5" y="13" width="6" height="2" fill="#ef4444" />
      <rect x="6" y="7" width="4" height="5" fill="#fde047" />
      <rect x="7" y="9" width="2" height="3" fill="#ffffff" />
    </svg>
  )
}

export function PixelFocusIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <rect x="3" y="2" width="10" height="2" fill="#1b162a" />
      <rect x="3" y="12" width="10" height="2" fill="#1b162a" />
      <rect x="4" y="4" width="8" height="2" fill="#c4b5fd" />
      <rect x="6" y="6" width="4" height="4" fill="#a78bfa" />
      <rect x="4" y="10" width="8" height="2" fill="#c4b5fd" />
      <rect x="6" y="10" width="4" height="2" fill="#facc15" />
      <rect x="7" y="8" width="2" height="2" fill="#facc15" />
    </svg>
  )
}

export function getWindowPixelIcon(id: WindowId, className?: string) {
  switch (id) {
    case 'greeting':
      return <PixelGreetingIcon className={className} />
    case 'tasks':
      return <PixelTasksIcon className={className} />
    case 'timeline':
      return <PixelTimelineIcon className={className} />
    case 'habits':
      return <PixelHabitsIcon className={className} />
    case 'focus':
      return <PixelFocusIcon className={className} />
  }
}
