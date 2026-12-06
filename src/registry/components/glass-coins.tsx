import { useEffect, useRef } from 'react'

interface Props {
  color?: string
  speed?: number
  className?: string
}

// Original canvas study inspired by React Bits Pro's visual concept. No vendor source.
export default function GlassCoins({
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
      ctx.strokeStyle = color
      for (let i = 0; i < 9; i++) {
        const phase = t * 0.6 + i * 0.72,
          x = w * (0.12 + i * 0.095),
          y = h * 0.5 + Math.sin(phase) * h * 0.23
        const r = Math.min(w * 0.065, h * 0.16),
          flip = 0.12 + Math.abs(Math.cos(phase)) * 0.88
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(Math.sin(phase) * 0.35)
        ctx.scale(flip, 1)
        const glass = ctx.createLinearGradient(-r, -r, r, r)
        glass.addColorStop(0, '#ffffff77')
        glass.addColorStop(0.35, color + '22')
        glass.addColorStop(1, color + '99')
        ctx.fillStyle = glass
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.arc(0, 0, r, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
        ctx.strokeStyle = '#ffffff66'
        ctx.beginPath()
        ctx.arc(-r * 0.06, -r * 0.04, r * 0.82, 3.3, 5.5)
        ctx.stroke()
        ctx.strokeStyle = color
        ctx.font = `${r * 0.75}px monospace`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillStyle = '#ffffffbb'
        ctx.fillText(i % 2 ? '✳' : 'S', 0, 1)
        ctx.restore()
      }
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
