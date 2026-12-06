import { useEffect, useRef } from 'react'

interface Props {
  color?: string
  speed?: number
  className?: string
}

// Original Canvas 2D interpretation of a free React Bits reference. No vendor source.
// Pointer/touch interaction, offscreen suspension, capped DPR and a reduced-motion still.
export default function Heatwave({
  color = '#ff783d',
  speed = 1,
  className = '',
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let pointerX = 0.5,
      pointerY = 0.5,
      pulse = -10
    const move = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect()
      pointerX = (event.clientX - box.left) / Math.max(1, box.width)
      pointerY = (event.clientY - box.top) / Math.max(1, box.height)
      if (motion.matches || speed === 0) sync()
    }
    const press = () => {
      pulse = elapsed
      if (motion.matches || speed === 0) sync()
    }
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerdown', press)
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
      const ox = w * (0.5 + (pointerX - 0.5) * 0.12),
        oy = h * 1.13
      const radius = Math.hypot(w * 0.65, h * 1.12)
      ctx.globalCompositeOperation = 'screen'
      const glow = ctx.createRadialGradient(ox, oy, 0, ox, oy, radius * 0.8)
      glow.addColorStop(0, color + '44')
      glow.addColorStop(0.4, color + '12')
      glow.addColorStop(1, 'transparent')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, w, h)
      for (let i = 0; i < 42; i++) {
        const distance = (i / 42 + t * 0.045) % 1
        const r = 20 + distance * radius
        const strength = Math.pow(Math.sin(distance * Math.PI), 1.3)
        const kick =
          Math.max(0, 1 - Math.abs(distance - (t - pulse) * 0.5) * 12) *
          Math.max(0, 1 - (t - pulse) * 0.4)
        ctx.beginPath()
        for (let j = 0; j <= 110; j++) {
          const angle = Math.PI + (j / 110) * Math.PI
          const ripple =
            Math.sin(angle * 7 + t * 0.8 + distance * 5) * r * 0.024
          const x = ox + Math.cos(angle) * (r + ripple),
            y = oy + Math.sin(angle) * (r * 0.8 + ripple)
          if (j === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.strokeStyle = color
        ctx.globalAlpha = strength * (0.2 + kick * 0.6)
        ctx.lineWidth = 1 + strength * 1.3 + kick * 2
        ctx.stroke()
        ctx.globalAlpha = strength * 0.12
        ctx.lineWidth = 7
        ctx.stroke()
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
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
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerdown', press)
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
