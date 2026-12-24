import { useEffect, useRef } from 'react'

interface GridBeamsProps {
  beamColor?: string
  lineColor?: string
  cellSize?: number
  /** New beams per second */
  rate?: number
  className?: string
}

interface Beam {
  vertical: boolean
  line: number
  pos: number
  speed: number
  length: number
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

export default function GridBeams({
  beamColor = '#ffb27a',
  lineColor = 'rgba(255, 255, 255, 0.1)',
  cellSize = 56,
  rate = 8,
  className = '',
}: GridBeamsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const parent = canvas?.parentElement
    const ctx = canvas?.getContext('2d')
    if (!canvas || !parent || !ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let width = 0
    let height = 0
    let last = performance.now()
    let beams: Beam[] = []

    const resize = () => {
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const spawn = (vertical: boolean, line: number) => {
      const reverse = Math.random() < 0.5
      const span = vertical ? height : width
      beams.push({
        vertical,
        line,
        pos: reverse ? span + 100 : -100,
        speed: (reverse ? -1 : 1) * (2 + Math.random() * 4),
        length: 60 + Math.random() * 120,
      })
    }

    const spawnRandom = () => {
      const vertical = Math.random() < 0.5
      const lines = Math.floor((vertical ? width : height) / cellSize)
      spawn(vertical, Math.floor(Math.random() * (lines + 1)) * cellSize)
    }

    const draw = (now: number) => {
      // After a pause, carry on instead of catching up
      if (Math.random() < (rate * Math.min(now - last, 100)) / 1000) spawnRandom()
      last = now
      ctx.clearRect(0, 0, width, height)

      ctx.strokeStyle = lineColor
      ctx.lineWidth = 1
      ctx.beginPath()
      for (let x = 0; x <= width; x += cellSize) {
        ctx.moveTo(x + 0.5, 0)
        ctx.lineTo(x + 0.5, height)
      }
      for (let y = 0; y <= height; y += cellSize) {
        ctx.moveTo(0, y + 0.5)
        ctx.lineTo(width, y + 0.5)
      }
      ctx.stroke()

      // Each beam is a short streak travelling along a grid line
      ctx.lineWidth = 2.5
      ctx.lineCap = 'round'
      for (const b of beams) {
        b.pos += b.speed
        const tail = b.pos - Math.sign(b.speed) * b.length
        const [x1, y1, x2, y2] = b.vertical
          ? [b.line + 0.5, tail, b.line + 0.5, b.pos]
          : [tail, b.line + 0.5, b.pos, b.line + 0.5]
        const gradient = ctx.createLinearGradient(x1, y1, x2, y2)
        gradient.addColorStop(0, 'transparent')
        gradient.addColorStop(1, beamColor)
        ctx.strokeStyle = gradient
        ctx.beginPath()
        ctx.moveTo(x1, y1)
        ctx.lineTo(x2, y2)
        ctx.stroke()
      }
      beams = beams.filter((b) => b.pos > -300 && b.pos < Math.max(width, height) + 300)

    }
    const stop = animate(canvas, resize, draw, 180)

    // Moving the cursor fires beams along the nearest grid lines
    let lastSpawn = 0
    const onMove = (e: PointerEvent) => {
      const now = performance.now()
      if (now - lastSpawn < 120) return
      lastSpawn = now
      const r = canvas.getBoundingClientRect()
      const x = Math.round((e.clientX - r.left) / cellSize) * cellSize
      const y = Math.round((e.clientY - r.top) / cellSize) * cellSize
      if (Math.random() < 0.5) spawn(true, x)
      else spawn(false, y)
    }

    parent.addEventListener('pointermove', onMove)

    return () => {
      stop()
      parent.removeEventListener('pointermove', onMove)
    }
  }, [beamColor, lineColor, cellSize, rate])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none absolute inset-0 size-full ${className}`}
    />
  )
}
