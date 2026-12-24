import { useEffect, useRef } from 'react'

interface MatrixRainProps {
  color?: string
  fontSize?: number
  /** Frames per second */
  fps?: number
  className?: string
}

const CHARS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789ABCDEF<>/{}'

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

export default function MatrixRain({
  color = '#5fcf86',
  fontSize = 16,
  fps = 24,
  className = '',
}: MatrixRainProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let width = 0
    let height = 0
    let drops: number[] = []
    let last = 0

    const resize = () => {
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      // Some columns start on screen, so it already rains in the first second
      drops = Array.from({ length: Math.ceil(width / fontSize) }, () =>
        Math.floor(((Math.random() * 2 - 1) * height) / fontSize),
      )
    }

    const draw = (now: number) => {
      if (last && now - last < 1000 / fps - 2) return
      last = now

      // Fade what's already drawn instead of painting a background colour,
      // so the effect works on top of any background
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = 'rgba(0, 0, 0, 0.12)'
      ctx.fillRect(0, 0, width, height)
      ctx.globalCompositeOperation = 'source-over'

      ctx.font = `${fontSize}px monospace`
      drops.forEach((y, i) => {
        const char = CHARS[Math.floor(Math.random() * CHARS.length)]
        ctx.fillStyle = Math.random() > 0.96 ? '#eafff0' : color
        ctx.fillText(char, i * fontSize, y * fontSize)
        drops[i] = y * fontSize > height && Math.random() > 0.975 ? 0 : y + 1
      })
    }
    const stop = animate(canvas, resize, draw, 200)

    return () => {
      stop()
    }
  }, [color, fontSize, fps])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none absolute inset-0 size-full ${className}`}
    />
  )
}
