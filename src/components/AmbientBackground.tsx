import { useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

type SkyPhase = 'sunrise' | 'day' | 'dusk' | 'night'

interface PhasePalette {
  skyGradient: string
  blobs: [string, string, string]
  horizonGlow?: string
}

const PHASE_PALETTES: Record<SkyPhase, PhasePalette> = {
  sunrise: {
    skyGradient:
      'linear-gradient(170deg, #1e3a5f 0%, #5b4b8a 38%, #d9777f 72%, #f6b082 100%)',
    blobs: [
      'rgba(251, 146, 60, 0.34)', // peach
      'rgba(244, 114, 182, 0.30)', // pink
      'rgba(96, 165, 250, 0.28)', // sky blue
    ],
    horizonGlow:
      'radial-gradient(ellipse 75% 45% at 50% 105%, rgba(253, 186, 116, 0.45), transparent 70%)',
  },
  day: {
    skyGradient:
      'linear-gradient(175deg, #0f294a 0%, #1d4ed8 40%, #38bdf8 82%, #7dd3fc 100%)',
    blobs: [
      'rgba(56, 189, 248, 0.32)',
      'rgba(129, 140, 248, 0.22)',
      'rgba(186, 230, 253, 0.24)',
    ],
  },
  dusk: {
    skyGradient:
      'linear-gradient(170deg, #131129 0%, #3b1d5e 42%, #9d3b66 76%, #ea580c 100%)',
    blobs: [
      'rgba(249, 115, 22, 0.34)', // orange
      'rgba(168, 85, 247, 0.32)', // purple
      'rgba(236, 72, 153, 0.22)', // magenta
    ],
    horizonGlow:
      'radial-gradient(ellipse 80% 45% at 50% 105%, rgba(251, 146, 60, 0.4), transparent 70%)',
  },
  night: {
    skyGradient:
      'linear-gradient(175deg, #040714 0%, #09122c 48%, #0f1d3d 100%)',
    blobs: [
      'rgba(56, 189, 248, 0.16)',
      'rgba(99, 102, 241, 0.20)',
      'rgba(45, 212, 191, 0.13)',
    ],
  },
}

function getEffectiveHour(): number {
  const param = new URLSearchParams(window.location.search).get('hour')
  if (param !== null) {
    const parsed = Number(param)
    if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 23) {
      return Math.floor(parsed)
    }
  }
  return new Date().getHours()
}

function getSkyPhase(hour: number): SkyPhase {
  if (hour >= 5 && hour < 11) return 'sunrise'
  if (hour >= 11 && hour < 17) return 'day'
  if (hour >= 17 && hour < 20) return 'dusk'
  return 'night'
}

interface Star {
  x: number
  y: number
  r: number
  baseAlpha: number
  phase: number
  speed: number
}

interface ShootingStar {
  x: number
  y: number
  vx: number
  vy: number
  length: number
  life: number
  maxLife: number
}

interface Cloud {
  x: number
  y: number
  w: number
  h: number
  speed: number
  alpha: number
}

export function AmbientBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const shouldReduceMotion = useReducedMotion()
  const [phase, setPhase] = useState<SkyPhase>(() => getSkyPhase(getEffectiveHour()))

  // Keep sky phase synced with local time (unless ?hour= override is present)
  useEffect(() => {
    const interval = window.setInterval(() => {
      setPhase(getSkyPhase(getEffectiveHour()))
    }, 30_000)
    return () => window.clearInterval(interval)
  }, [])

  // Canvas layer for night (twinkling stars, rare shooting star, moon glow)
  // and day (slow drifting clouds)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    // Seed stars for night
    const starCount = Math.min(130, Math.max(60, Math.floor((width * height) / 14000)))
    const stars: Star[] = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height * 0.82,
      r: 0.6 + Math.random() * 1.4,
      baseAlpha: 0.25 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2,
      speed: 0.6 + Math.random() * 1.6,
    }))

    // Seed soft clouds for day
    const clouds: Cloud[] = Array.from({ length: 7 }, (_, idx) => ({
      x: (idx / 7) * (width + 400) - 200,
      y: height * (0.1 + (idx % 4) * 0.14) + Math.random() * 30,
      w: 240 + Math.random() * 220,
      h: 70 + Math.random() * 45,
      speed: 6 + Math.random() * 8,
      alpha: 0.08 + Math.random() * 0.09,
    }))

    let shootingStar: ShootingStar | null = null
    let nextShootingStarAt = performance.now() + 5000 + Math.random() * 9000

    let rafId = 0
    let lastTime = performance.now()

    const drawFrame = (now: number, animate: boolean) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1)
      lastTime = now
      ctx.clearRect(0, 0, width, height)

      if (phase === 'night') {
        // Subtle moon glow in upper right
        const moonX = width * 0.82
        const moonY = height * 0.18
        const halo = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 170)
        halo.addColorStop(0, 'rgba(226, 232, 240, 0.34)')
        halo.addColorStop(0.22, 'rgba(191, 219, 254, 0.14)')
        halo.addColorStop(1, 'rgba(15, 23, 42, 0)')
        ctx.fillStyle = halo
        ctx.beginPath()
        ctx.arc(moonX, moonY, 170, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = 'rgba(241, 245, 249, 0.78)'
        ctx.beginPath()
        ctx.arc(moonX, moonY, 18, 0, Math.PI * 2)
        ctx.fill()

        // Twinkling stars
        const t = now / 1000
        for (const star of stars) {
          const twinkle = animate
            ? 0.55 + 0.45 * Math.sin(t * star.speed + star.phase)
            : 0.8
          ctx.fillStyle = `rgba(226, 232, 240, ${(star.baseAlpha * twinkle).toFixed(3)})`
          ctx.beginPath()
          ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2)
          ctx.fill()
        }

        // Rare shooting star
        if (animate) {
          if (!shootingStar && now >= nextShootingStarAt) {
            shootingStar = {
              x: width * (0.2 + Math.random() * 0.6),
              y: height * (0.06 + Math.random() * 0.25),
              vx: 460 + Math.random() * 220,
              vy: 180 + Math.random() * 110,
              length: 90 + Math.random() * 50,
              life: 0,
              maxLife: 0.75,
            }
            nextShootingStarAt = now + 9000 + Math.random() * 14000
          }

          if (shootingStar) {
            shootingStar.life += dt
            shootingStar.x += shootingStar.vx * dt
            shootingStar.y += shootingStar.vy * dt

            const progress = shootingStar.life / shootingStar.maxLife
            const alpha = progress < 0.2 ? progress / 0.2 : 1 - (progress - 0.2) / 0.8
            const norm = Math.hypot(shootingStar.vx, shootingStar.vy)
            const tx = shootingStar.x - (shootingStar.vx / norm) * shootingStar.length
            const ty = shootingStar.y - (shootingStar.vy / norm) * shootingStar.length

            const grad = ctx.createLinearGradient(tx, ty, shootingStar.x, shootingStar.y)
            grad.addColorStop(0, 'rgba(255, 255, 255, 0)')
            grad.addColorStop(1, `rgba(224, 242, 254, ${Math.max(0, alpha * 0.85).toFixed(3)})`)

            ctx.strokeStyle = grad
            ctx.lineWidth = 1.6
            ctx.beginPath()
            ctx.moveTo(tx, ty)
            ctx.lineTo(shootingStar.x, shootingStar.y)
            ctx.stroke()

            if (shootingStar.life >= shootingStar.maxLife) {
              shootingStar = null
            }
          }
        }
      } else if (phase === 'day') {
        // Soft drifting clouds
        for (const cloud of clouds) {
          if (animate) {
            cloud.x += cloud.speed * dt
            if (cloud.x - cloud.w > width + 100) {
              cloud.x = -cloud.w - 80
            }
          }

          const grad = ctx.createRadialGradient(
            cloud.x,
            cloud.y,
            cloud.h * 0.2,
            cloud.x,
            cloud.y,
            cloud.w * 0.55,
          )
          grad.addColorStop(0, `rgba(255, 255, 255, ${cloud.alpha})`)
          grad.addColorStop(0.55, `rgba(241, 245, 249, ${(cloud.alpha * 0.55).toFixed(3)})`)
          grad.addColorStop(1, 'rgba(255, 255, 255, 0)')

          ctx.fillStyle = grad
          ctx.beginPath()
          ctx.ellipse(cloud.x, cloud.y, cloud.w * 0.55, cloud.h * 0.5, 0, 0, Math.PI * 2)
          ctx.fill()
        }
      }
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

    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', handleVisibility)

    if (shouldReduceMotion || document.hidden) {
      drawFrame(performance.now(), false)
    } else {
      rafId = window.requestAnimationFrame(loop)
    }

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [phase, shouldReduceMotion])

  const palette = PHASE_PALETTES[phase]

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ background: palette.skyGradient }}
    >
      {/* Horizon warmth for sunrise / dusk */}
      {palette.horizonGlow && (
        <div
          className="absolute inset-0"
          style={{ background: palette.horizonGlow }}
        />
      )}

      {/* 3 large drifting aurora blobs */}
      <div
        className="aurora-blob-1 absolute -top-32 -left-24 h-[34rem] w-[34rem] rounded-full blur-[110px]"
        style={{ background: palette.blobs[0] }}
      />
      <div
        className="aurora-blob-2 absolute top-1/4 -right-28 h-[36rem] w-[36rem] rounded-full blur-[120px]"
        style={{ background: palette.blobs[1] }}
      />
      <div
        className="aurora-blob-3 absolute -bottom-36 left-1/4 h-[32rem] w-[32rem] rounded-full blur-[120px]"
        style={{ background: palette.blobs[2] }}
      />

      {/* Canvas stars / moon / clouds */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Subtle readability vignette so card text stays crisp */}
      <div className="absolute inset-0 bg-slate-950/25" />

      {/* Subtle grain overlay */}
      <div className="bg-grain absolute inset-0 opacity-[0.04]" />
    </div>
  )
}
