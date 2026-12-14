import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'
import { useEffect, useRef, useState } from 'react'
import type { WindowId, WindowLayout } from '../lib/storage'

interface RetroWindowProps {
  id: WindowId
  title: string
  titleBarClass: string
  icon: ReactNode
  layout: WindowLayout
  isDesktop: boolean
  isFocused: boolean
  desktopWidthClass?: string
  onFocus: (id: WindowId) => void
  onMove: (id: WindowId, x: number, y: number) => void
  onMinimize: (id: WindowId) => void
  onClose: (id: WindowId) => void
  children: ReactNode
}

export function RetroWindow({
  id,
  title,
  titleBarClass,
  icon,
  layout,
  isDesktop,
  isFocused,
  desktopWidthClass = 'md:w-[430px]',
  onFocus,
  onMove,
  onMinimize,
  onClose,
  children,
}: RetroWindowProps) {
  const shouldReduceMotion = useReducedMotion()
  const windowRef = useRef<HTMLElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const dragOrigin = useRef<{
    startX: number
    startY: number
    origX: number
    origY: number
  } | null>(null)

  useEffect(() => {
    if (!isDragging) return

    const handlePointerMove = (e: PointerEvent) => {
      if (!dragOrigin.current) return
      const dx = e.clientX - dragOrigin.current.startX
      const dy = e.clientY - dragOrigin.current.startY
      const winWidth = windowRef.current?.offsetWidth ?? 360
      const maxX = Math.max(16, window.innerWidth - Math.min(winWidth, 160))
      const maxY = Math.max(16, window.innerHeight - 96)
      const nextX = Math.min(Math.max(0, dragOrigin.current.origX + dx), maxX)
      const nextY = Math.min(Math.max(0, dragOrigin.current.origY + dy), maxY)
      onMove(id, nextX, nextY)
    }

    const handlePointerUp = () => {
      setIsDragging(false)
      dragOrigin.current = null
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)
    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
    }
  }, [id, isDragging, onMove])

  if (layout.closed || layout.minimized) {
    return null
  }

  const handleTitlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDesktop) return
    if ((e.target as HTMLElement).closest('button')) return
    e.preventDefault()
    onFocus(id)
    dragOrigin.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: layout.x,
      origY: layout.y,
    }
    setIsDragging(true)
  }

  return (
    <motion.section
      ref={windowRef}
      aria-label={title}
      onPointerDown={() => onFocus(id)}
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.16, ease: 'easeOut' }}
      style={
        isDesktop
          ? {
              position: 'absolute',
              left: layout.x,
              top: layout.y,
              zIndex: layout.zIndex,
            }
          : undefined
      }
      className={`melo-bevel flex w-full flex-col bg-[#f5f2fc] text-slate-900 ${desktopWidthClass} ${
        isFocused ? 'ring-2 ring-white/50' : ''
      }`}
    >
      {/* Candy Title Bar */}
      <div
        onPointerDown={handleTitlePointerDown}
        className={`flex items-center justify-between gap-2 border-b-2 border-[#1b162a] px-2.5 py-1.5 select-none ${titleBarClass} ${
          isDesktop ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : ''
        }`}
      >
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center border border-[#1b162a] bg-white/80">
            {icon}
          </span>
          <span className="font-pixel truncate text-xs font-bold tracking-tight text-[#1b162a]">
            {title}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onMinimize(id)
            }}
            aria-label={`Minimise ${title}`}
            className="melo-btn font-pixel flex h-5 w-5 items-center justify-center text-[11px] font-bold leading-none text-[#1b162a]"
          >
            _
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onClose(id)
            }}
            aria-label={`Close ${title}`}
            className="melo-btn font-pixel flex h-5 w-5 items-center justify-center text-[11px] font-bold leading-none text-[#1b162a] hover:!bg-[#ff8fa3]"
          >
            ×
          </button>
        </div>
      </div>

      {/* Window Content */}
      <div className="p-3.5 sm:p-4">{children}</div>
    </motion.section>
  )
}
