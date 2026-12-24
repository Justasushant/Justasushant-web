import { useEffect, useRef } from 'react'

interface FlickeringGridProps {
  color?: string
  squareSize?: number
  gap?: number
  /** Chance (0 to 1) that a square changes, 20 times a second */
  flickerChance?: number
  maxOpacity?: number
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

export default function FlickeringGrid({
  color = '#f4b942',
  squareSize = 6,
  gap = 9,
  flickerChance = 0.03,
  maxOpacity = 0.7,
  className = '',
}: FlickeringGridProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const cell = squareSize + gap
    let cols = 0
    let rows = 0
    let opacities = new Float32Array(0)
    let last = 0

    const resize = () => {
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      cols = Math.ceil(width / cell)
      rows = Math.ceil(height / cell)
      opacities = Float32Array.from({ length: cols * rows }, () => Math.random() * maxOpacity)
    }

    const draw = (now: number) => {
      if (last && now - last < 50) return
      last = now

      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = color
      for (let i = 0; i < opacities.length; i++) {
        if (Math.random() < flickerChance) opacities[i] = Math.random() * maxOpacity
        ctx.globalAlpha = opacities[i]
        ctx.fillRect((i % cols) * cell, Math.floor(i / cols) * cell, squareSize, squareSize)
      }
    }
    const stop = animate(canvas, resize, draw)

    return () => {
      stop()
    }
  }, [color, squareSize, gap, flickerChance, maxOpacity])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none absolute inset-0 size-full ${className}`}
    />
  )
}
