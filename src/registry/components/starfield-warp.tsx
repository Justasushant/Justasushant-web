import { useEffect, useRef } from 'react'

interface StarfieldWarpProps {
  count?: number
  color?: string
  /** Cruising speed */
  speed?: number
  /** Speed while the pointer is held down */
  warpSpeed?: number
  className?: string
}

// Calls draw about 60 times a second, whatever the display's refresh rate, and
// only while the canvas is on screen. With reduced motion it draws a still picture.
function animate(canvas: HTMLCanvasElement, resize: () => void, draw: (now: number) => void, stillFrames = 1) {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let frame = 0
  let next = 0
  const loop = (now: number) => {
    frame = requestAnimationFrame(loop)
    if (now < next - 4) return
    next = Math.max(next + 1000 / 60, now - 16)
    draw(now)
  }
  const size = new ResizeObserver(() => {
    resize()
    if (still) for (let i = 0; i < stillFrames; i++) draw(performance.now() + i * 17)
  })
  const view = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame)
    if (entry.isIntersecting && !still) frame = requestAnimationFrame(loop)
  })
  size.observe(canvas)
  view.observe(canvas)
  return () => {
    cancelAnimationFrame(frame)
    size.disconnect()
    view.disconnect()
  }
}

export default function StarfieldWarp({
  count = 500,
  color = '#fff6e0',
  speed = 2,
  warpSpeed = 45,
  className = '',
}: StarfieldWarpProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const parent = canvas?.parentElement
    const ctx = canvas?.getContext('2d')
    if (!canvas || !parent || !ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const DEPTH = 1000
    let width = 0
    let height = 0
    let current = speed
    let warping = false
    // The vanishing point leans toward the cursor
    const center = { x: 0, y: 0, tx: 0, ty: 0 }

    const resize = () => {
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      center.x = center.tx = width / 2
      center.y = center.ty = height / 2
    }

    const spawn = (z = Math.random() * DEPTH) => ({
      x: (Math.random() - 0.5) * 2000,
      y: (Math.random() - 0.5) * 2000,
      z,
      pz: z,
    })
    const stars = Array.from({ length: count }, () => spawn())

    const draw = () => {
      current += ((warping ? warpSpeed : speed) - current) * 0.05
      center.x += (center.tx - center.x) * 0.05
      center.y += (center.ty - center.y) * 0.05

      ctx.clearRect(0, 0, width, height)
      ctx.strokeStyle = color
      ctx.lineCap = 'round'

      for (const s of stars) {
        s.pz = s.z
        s.z -= current
        if (s.z < 1) {
          Object.assign(s, spawn(DEPTH))
          continue
        }
        const scale = 300 / s.z
        const prevScale = 300 / s.pz
        const x = center.x + s.x * scale
        const y = center.y + s.y * scale
        const px = center.x + s.x * prevScale
        const py = center.y + s.y * prevScale

        ctx.globalAlpha = Math.min(1, (1 - s.z / DEPTH) * 1.4)
        ctx.lineWidth = Math.max(0.8, (1 - s.z / DEPTH) * 3.4)
        ctx.beginPath()
        ctx.moveTo(px, py)
        ctx.lineTo(x + 0.1, y + 0.1)
        ctx.stroke()
      }

      ctx.globalAlpha = 1
    }
    const stop = animate(canvas, resize, draw)

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      center.tx = width / 2 + (e.clientX - r.left - width / 2) * 0.35
      center.ty = height / 2 + (e.clientY - r.top - height / 2) * 0.35
    }
    const onDown = () => {
      warping = true
    }
    // A cancelled touch never sends pointerup, which would leave it stuck in warp
    const onUp = () => {
      warping = false
    }
    parent.addEventListener('pointermove', onMove)
    parent.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)

    return () => {
      stop()
      parent.removeEventListener('pointermove', onMove)
      parent.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [count, color, speed, warpSpeed])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none absolute inset-0 size-full ${className}`}
    />
  )
}
