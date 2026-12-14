import { useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

export type SkyPhase = 'sunrise' | 'day' | 'dusk' | 'night'

export function getEffectiveHour(): number {
  const param = new URLSearchParams(window.location.search).get('hour')
  if (param !== null) {
    const parsed = Number(param)
    if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 23) {
      return Math.floor(parsed)
    }
  }
  return new Date().getHours()
}

export function getSkyPhase(hour: number): SkyPhase {
  if (hour >= 5 && hour < 11) return 'sunrise'
  if (hour >= 11 && hour < 17) return 'day'
  if (hour >= 17 && hour < 20) return 'dusk'
  return 'night'
}

const SKY_BANDS: Record<SkyPhase, string[]> = {
  sunrise: ['#364878', '#5b588f', '#9b648f', '#d97a83', '#f4a27e', '#fbd09c'],
  day: ['#2868b8', '#3c84d6', '#56a3e8', '#7ac0f5', '#a3d9fb'],
  dusk: ['#1a1638', '#36225a', '#642c6b', '#a83c63', '#dc6049', '#f59e42'],
  night: ['#070b1a', '#0b122b', '#101b3d', '#162650'],
}

const HILL_COLORS: Record<SkyPhase, [string, string]> = {
  sunrise: ['#4b3966', '#2c2042'],
  day: ['#3d7a7e', '#26585c'],
  dusk: ['#351d47', '#1e102b'],
  night: ['#0d152b', '#070b18'],
}

interface PixelStar {
  x: number
  y: number
  phase: number
  speed: number
  size: 1 | 2
}

interface PixelCloud {
  x: number
  y: number
  w: number
  speed: number
}

interface ShootingStar {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
}

export function PixelWallpaper() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const shouldReduceMotion = useReducedMotion()
  const [phase, setPhase] = useState<SkyPhase>(() => getSkyPhase(getEffectiveHour()))

  useEffect(() => {
    const interval = window.setInterval(() => {
      setPhase(getSkyPhase(getEffectiveHour()))
    }, 30_000)
    return () => window.clearInterval(interval)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Low-res pixel art buffer scaled cleanly with CSS pixelated rendering
    const W = 320
    const H = 180
    canvas.width = W
    canvas.height = H

    const stars: PixelStar[] = Array.from({ length: 64 }, () => ({
      x: Math.floor(Math.random() * W),
      y: Math.floor(Math.random() * (H * 0.72)),
      phase: Math.random() * Math.PI * 2,
      speed: 1.2 + Math.random() * 2.4,
      size: Math.random() > 0.82 ? 2 : 1,
    }))

    const clouds: PixelCloud[] = [
      { x: 30, y: 32, w: 42, speed: 3.5 },
      { x: 140, y: 50, w: 56, speed: 2.2 },
      { x: 245, y: 26, w: 38, speed: 4.1 },
      { x: 95, y: 74, w: 48, speed: 2.8 },
    ]

    let shootingStar: ShootingStar | null = null
    let nextShotAt = performance.now() + 4500 + Math.random() * 8000
    let rafId = 0
    let lastTime = performance.now()

    const drawPixelCloud = (cx: number, cy: number, cw: number, color: string) => {
      const x = Math.round(cx)
      const y = Math.round(cy)
      ctx.fillStyle = color
      ctx.fillRect(x, y + 6, cw, 8)
      ctx.fillRect(x + 6, y + 2, cw - 12, 12)
      ctx.fillRect(x + 12, y - 2, cw - 26, 6)
    }

    const drawHills = (backColor: string, frontColor: string) => {
      ctx.fillStyle = backColor
      for (let x = 0; x < W; x += 2) {
        const h =
          28 +
          Math.round(Math.sin(x * 0.025) * 10 + Math.cos(x * 0.055) * 5)
        ctx.fillRect(x, H - h, 2, h)
      }

      ctx.fillStyle = frontColor
      for (let x = 0; x < W; x += 2) {
        const h =
          18 +
          Math.round(Math.cos(x * 0.032 + 1.2) * 7 + Math.sin(x * 0.07) * 4)
        ctx.fillRect(x, H - h, 2, h)
      }
    }

    const drawFrame = (now: number, animate: boolean) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1)
      lastTime = now

      const bands = SKY_BANDS[phase]
      const bandHeight = Math.ceil(H / bands.length)
      bands.forEach((color, idx) => {
        ctx.fillStyle = color
        ctx.fillRect(0, idx * bandHeight, W, bandHeight + 1)
      })

      if (phase === 'sunrise' || phase === 'dusk') {
        const sunX = phase === 'sunrise' ? 86 : 232
        const sunY = phase === 'sunrise' ? 128 : 132
        ctx.fillStyle =
          phase === 'sunrise' ? 'rgba(254, 215, 170, 0.25)' : 'rgba(251, 146, 60, 0.25)'
        ctx.fillRect(sunX - 18, sunY - 18, 36, 36)
        ctx.fillStyle = phase === 'sunrise' ? '#fde68a' : '#fb923c'
        ctx.fillRect(sunX - 10, sunY - 10, 20, 20)
        ctx.fillStyle = phase === 'sunrise' ? '#fef3c7' : '#fdba74'
        ctx.fillRect(sunX - 7, sunY - 7, 14, 14)
      }

      if (phase === 'day' || phase === 'sunrise' || phase === 'dusk') {
        const cloudColor =
          phase === 'day'
            ? 'rgba(255, 255, 255, 0.85)'
            : phase === 'sunrise'
              ? 'rgba(254, 215, 170, 0.55)'
              : 'rgba(244, 114, 182, 0.4)'

        for (const cloud of clouds) {
          if (animate) {
            cloud.x += cloud.speed * dt
            if (cloud.x > W + 20) cloud.x = -cloud.w - 20
          }
          drawPixelCloud(cloud.x, cloud.y, cloud.w, cloudColor)
        }
      }

      if (phase === 'night') {
        // Pixel moon + glow
        const mx = 258
        const my = 34
        ctx.fillStyle = 'rgba(191, 219, 254, 0.16)'
        ctx.fillRect(mx - 14, my - 14, 28, 28)
        ctx.fillStyle = 'rgba(224, 242, 254, 0.28)'
        ctx.fillRect(mx - 10, my - 10, 20, 20)
        ctx.fillStyle = '#f1f5f9'
        ctx.fillRect(mx - 6, my - 6, 12, 12)
        // Moon craters
        ctx.fillStyle = '#cbd5e1'
        ctx.fillRect(mx - 3, my - 2, 2, 2)
        ctx.fillRect(mx + 1, my + 2, 2, 2)

        // Twinkling pixel stars
        const t = now / 1000
        for (const star of stars) {
          const on = animate ? Math.sin(t * star.speed + star.phase) > -0.25 : true
          ctx.fillStyle = on ? '#e2e8f0' : '#475569'
          ctx.fillRect(star.x, star.y, star.size, star.size)
        }

        // Rare pixel shooting star
        if (animate) {
          if (!shootingStar && now >= nextShotAt) {
            shootingStar = {
              x: 40 + Math.random() * 180,
              y: 12 + Math.random() * 45,
              vx: 140,
              vy: 55,
              life: 0,
              maxLife: 0.65,
            }
            nextShotAt = now + 8000 + Math.random() * 12000
          }

          if (shootingStar) {
            shootingStar.life += dt
            shootingStar.x += shootingStar.vx * dt
            shootingStar.y += shootingStar.vy * dt

            ctx.fillStyle = '#e0f2fe'
            for (let i = 0; i < 6; i += 1) {
              const px = Math.round(shootingStar.x - i * 3)
              const py = Math.round(shootingStar.y - i * 1.2)
              ctx.fillRect(px, py, i === 0 ? 2 : 1, i === 0 ? 2 : 1)
            }

            if (shootingStar.life >= shootingStar.maxLife) {
              shootingStar = null
            }
          }
        }
      }

      const [backHill, frontHill] = HILL_COLORS[phase]
      drawHills(backHill, frontHill)
    }

    const loop = (now: number) => {
      if (document.hidden || shouldReduceMotion) {
        drawFrame(now, false)
        return
      }
      drawFrame(now, true)
      rafId = window.requestAnimationFrame(loop)
    }

    const handleVisibility = () => {
      window.cancelAnimationFrame(rafId)
      if (!document.hidden && !shouldReduceMotion) {
        lastTime = performance.now()
        rafId = window.requestAnimationFrame(loop)
      }
    }

    document.addEventListener('visibilitychange', handleVisibility)

    if (shouldReduceMotion || document.hidden) {
      drawFrame(performance.now(), false)
    } else {
      rafId = window.requestAnimationFrame(loop)
    }

    return () => {
      window.cancelAnimationFrame(rafId)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [phase, shouldReduceMotion])

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <canvas
        ref={canvasRef}
        className="pixelated h-full w-full object-cover"
      />
    </div>
  )
}
