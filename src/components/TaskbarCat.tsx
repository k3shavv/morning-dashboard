import { useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'

function PixelCatSvg({
  sleeping,
  frame,
}: {
  sleeping: boolean
  frame: 0 | 1
}) {
  if (sleeping) {
    return (
      <svg
        viewBox="0 0 16 12"
        className="h-[60px] w-[84px]"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        {/* Curled sleeping ginger cat */}
        <rect x="3" y="5" width="9" height="5" fill="#fb923c" />
        <rect x="4" y="4" width="7" height="1" fill="#fb923c" />
        <rect x="2" y="7" width="2" height="3" fill="#fdba74" />
        {/* Ears */}
        <rect x="3" y="3" width="2" height="2" fill="#ea580c" />
        <rect x="7" y="3" width="2" height="2" fill="#ea580c" />
        {/* Closed eyes */}
        <rect x="4" y="6" width="2" height="1" fill="#1b162a" />
        <rect x="7" y="6" width="2" height="1" fill="#1b162a" />
        {/* Curled tail */}
        <rect x="11" y="8" width="3" height="2" fill="#ea580c" />
        <rect x="13" y="7" width="1" height="2" fill="#fdba74" />
      </svg>
    )
  }

  return (
    <svg
      viewBox="0 0 16 12"
      className="h-[60px] w-[84px]"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Tail */}
      <rect x="1" y={frame === 0 ? 3 : 4} width="2" height="3" fill="#ea580c" />
      {/* Body */}
      <rect x="3" y="5" width="7" height="4" fill="#fb923c" />
      {/* Head */}
      <rect x="9" y="3" width="5" height="5" fill="#fdba74" />
      {/* Ears */}
      <rect x="9" y="1" width="2" height="2" fill="#ea580c" />
      <rect x="12" y="1" width="2" height="2" fill="#ea580c" />
      {/* Eye + nose */}
      <rect x="12" y="4" width="1" height="1" fill="#1b162a" />
      <rect x="14" y="6" width="1" height="1" fill="#ff6b9d" />
      {/* Legs (2-frame walk) */}
      <rect x={frame === 0 ? 3 : 4} y="9" width="2" height="3" fill="#ea580c" />
      <rect x={frame === 0 ? 8 : 7} y="9" width="2" height="3" fill="#ea580c" />
    </svg>
  )
}

export function TaskbarCat() {
  const shouldReduceMotion = useReducedMotion()
  const [x, setX] = useState(48)
  const [dir, setDir] = useState<1 | -1>(1)
  const [frame, setFrame] = useState<0 | 1>(0)
  const [isIdle, setIsIdle] = useState(false)

  // Wake up on user activity; nap after 8s idle
  useEffect(() => {
    if (shouldReduceMotion) {
      setIsIdle(true)
      return
    }

    let idleTimer = window.setTimeout(() => setIsIdle(true), 8000)

    const wakeUp = () => {
      setIsIdle(false)
      window.clearTimeout(idleTimer)
      idleTimer = window.setTimeout(() => setIsIdle(true), 8000)
    }

    window.addEventListener('pointermove', wakeUp, { passive: true })
    window.addEventListener('pointerdown', wakeUp, { passive: true })
    window.addEventListener('keydown', wakeUp)

    return () => {
      window.clearTimeout(idleTimer)
      window.removeEventListener('pointermove', wakeUp)
      window.removeEventListener('pointerdown', wakeUp)
      window.removeEventListener('keydown', wakeUp)
    }
  }, [shouldReduceMotion])

  // Walk along the taskbar when awake & tab visible
  useEffect(() => {
    if (isIdle || shouldReduceMotion) return

    let rafId = 0
    let lastTime = performance.now()
    let stepAccum = 0

    const tick = (now: number) => {
      if (document.hidden) {
        lastTime = now
        rafId = window.requestAnimationFrame(tick)
        return
      }

      const dt = Math.min((now - lastTime) / 1000, 0.1)
      lastTime = now
      stepAccum += dt

      if (stepAccum >= 0.24) {
        stepAccum = 0
        setFrame((f) => (f === 0 ? 1 : 0))
      }

      const maxX = Math.max(120, window.innerWidth - 160)
      setX((prev) => {
        const next = prev + dir * 28 * dt
        if (next >= maxX) {
          setDir(-1)
          return maxX
        }
        if (next <= 24) {
          setDir(1)
          return 24
        }
        return next
      })

      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [dir, isIdle, shouldReduceMotion])

  return (
    <div
      aria-hidden="true"
      style={{
        transform: `translate3d(${Math.round(x)}px, 0, 0) scaleX(${isIdle ? 1 : dir})`,
      }}
      className="pointer-events-none absolute -top-[58px] left-0 flex items-end"
    >
      <PixelCatSvg sleeping={isIdle || Boolean(shouldReduceMotion)} frame={frame} />
      {isIdle && !shouldReduceMotion && (
        <span className="font-pixel -ml-2 mb-8 animate-pulse text-sm font-bold text-[#fde047] drop-shadow-[1px_1px_0_#1b162a]">
          z
        </span>
      )}
    </div>
  )
}
