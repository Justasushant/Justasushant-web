import { useEffect, useRef } from 'react'
import type { ButtonHTMLAttributes, MouseEvent } from 'react'

interface FireworksButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  colors?: string[]
  /** Rockets launched per click */
  rockets?: number
}

interface Spark {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  color: string
  rocket: boolean
}

const WIDTH = 360
const HEIGHT = 320

// Every click launches rockets that burst into fireworks above the button
export default function FireworksButton({
  children,
  colors = ['#ff7a2e', '#f4b942', '#ffe3b8', '#ef5a5a', '#8fd0c4'],
  rockets = 3,
  className = '',
  onClick,
  ...props
}: FireworksButtonProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const sparks = useRef<Spark[]>([])
  const raf = useRef(0)
  const last = useRef(0)

  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const run = (now: number) => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    // Measured in 60 fps frames, so fast displays do not speed the show up
    const step = Math.min(3, (now - last.current) / 16.7)
    last.current = now
    ctx.clearRect(0, 0, WIDTH, HEIGHT)
    ctx.lineCap = 'round'
    const next: Spark[] = []
    for (const s of sparks.current) {
      s.x += s.vx * step
      s.y += s.vy * step
      s.vy += (s.rocket ? 0.12 : 0.06) * step
      if (!s.rocket) {
        const drag = Math.pow(0.97, step)
        s.vx *= drag
        s.vy *= drag
        s.life -= 0.016 * step
      }
      // A rocket bursts at the top of its climb
      if (s.rocket && s.vy >= -0.6) {
        for (let i = 0; i < 36; i++) {
          const a = (i / 36) * Math.PI * 2
          const speed = 2 + Math.random() * 2.2
          next.push({ x: s.x, y: s.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life: 1, color: s.color, rocket: false })
        }
        continue
      }
      if (s.life <= 0) continue
      ctx.globalAlpha = s.life
      ctx.strokeStyle = s.color
      ctx.lineWidth = s.rocket ? 2 : 1.6
      ctx.beginPath()
      ctx.moveTo(s.x, s.y)
      ctx.lineTo(s.x - s.vx * 3, s.y - s.vy * 3)
      ctx.stroke()
      next.push(s)
    }
    ctx.globalAlpha = 1
    sparks.current = next
    raf.current = next.length ? requestAnimationFrame(run) : 0
  }

  const launch = (e: MouseEvent<HTMLButtonElement>) => {
    onClick?.(e)
    const el = canvas.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    for (let i = 0; i < rockets; i++) {
      sparks.current.push({
        x: WIDTH / 2 + (Math.random() - 0.5) * 30,
        y: HEIGHT - 40,
        vx: (i - (rockets - 1) / 2) * 1.1 + (Math.random() - 0.5) * 0.6,
        vy: -7 - Math.random() * 1.2,
        life: 1,
        color: colors[Math.floor(Math.random() * colors.length)],
        rocket: true,
      })
    }
    if (raf.current) return
    // Resizing clears the canvas, so only do it between shows
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    el.width = WIDTH * dpr
    el.height = HEIGHT * dpr
    el.getContext('2d')?.scale(dpr, dpr)
    last.current = performance.now()
    raf.current = requestAnimationFrame(run)
  }

  return (
    <span className="relative inline-flex">
      <canvas
        ref={canvas}
        aria-hidden
        className="pointer-events-none absolute -bottom-5 left-1/2 max-w-none -translate-x-1/2"
        style={{ width: WIDTH, height: HEIGHT }}
      />
      <button
        type="button"
        onClick={launch}
        className={`relative cursor-pointer rounded-full bg-[#f3ece1] px-8 py-3.5 font-semibold text-[#1a0e08] transition-transform focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current active:scale-95 ${className}`}
        {...props}
      >
        {children}
      </button>
    </span>
  )
}
