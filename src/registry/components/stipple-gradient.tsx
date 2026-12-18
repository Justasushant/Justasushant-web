import { useEffect, useRef } from 'react'

interface Props {
  color?: string
  speed?: number
  className?: string
}

// Original canvas study inspired by React Bits Pro's visual concept. No vendor source.
export default function StippleGradient({
  color = '#ff783d',
  speed = 1,
  className = '',
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0,
      visible = false,
      w = 1,
      h = 1,
      elapsed = 0,
      previous = 0
    const draw = (now: number) => {
      elapsed += previous ? Math.min(now - previous, 50) * 0.001 * speed : 0
      previous = now
      const t = elapsed
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = '#100e0c'
      ctx.fillRect(0, 0, w, h)
      const gap = Math.max(3, Math.sqrt((w * h) / 24000))
      ctx.fillStyle = color
      for (let y = 0; y < h; y += gap)
        for (let x = 0; x < w; x += gap) {
          const fold =
            Math.sin((x / w) * 5 + t * 0.25 + Math.sin((y / h) * 4 - t * 0.2)) *
            Math.cos((y / h) * 3 + t * 0.2)
          const noise =
            (((Math.sin(x * 127.1 + y * 311.7) * 43758.5453) % 1) + 1) % 1
          const density = (fold + 1) * 0.5
          if (noise < density) {
            ctx.globalAlpha = 0.25 + density * 0.7
            ctx.fillRect(x + noise * gap * 0.6, y + noise * gap * 0.5, 1.1, 1.1)
          }
        }
      ctx.globalAlpha = 1
      if (visible && !document.hidden && !motion.matches && speed > 0)
        frame = requestAnimationFrame(draw)
    }
    const sync = () => {
      cancelAnimationFrame(frame)
      previous = 0
      draw(performance.now())
    }
    const resize = new ResizeObserver(() => {
      const box = canvas.getBoundingClientRect()
      w = box.width
      h = box.height
      const dpr = Math.min(devicePixelRatio, 1.5)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      sync()
    })
    resize.observe(canvas)
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    observer.observe(canvas)
    document.addEventListener('visibilitychange', sync)
    motion.addEventListener('change', sync)
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
      motion.removeEventListener('change', sync)
    }
  }, [color, speed])
  return (
    <canvas
      ref={ref}
      aria-hidden
      className={`absolute inset-0 size-full ${className}`}
    />
  )
}
