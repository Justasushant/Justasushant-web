import { useEffect, useRef } from 'react'

interface Props {
  color?: string
  speed?: number
  className?: string
}

// Original Canvas 2D interpretation of a free React Bits reference. No vendor source.
// Pointer/touch interaction, offscreen suspension, capped DPR and a reduced-motion still.
export default function LineSpiral({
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
      const cx = w * (0.5 + (pointerX - 0.5) * 0.18),
        cy = h * (0.5 + (pointerY - 0.5) * 0.18)
      const outer = Math.hypot(w, h) * 0.65
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, outer * 0.6)
      glow.addColorStop(0, color + '22')
      glow.addColorStop(0.35, color + '0a')
      glow.addColorStop(1, 'transparent')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'screen'
      for (let strand = 0; strand < 18; strand++) {
        ctx.beginPath()
        for (let j = 0; j <= 150; j++) {
          const z = j / 150
          const r = 8 + Math.pow(z, 1.8) * outer
          const angle = (strand / 18) * Math.PI * 2 + z * 4.4 + t * 0.18
          const sway = Math.sin(z * 8 - t * 0.4) * r * 0.025
          const x = cx + Math.cos(angle) * r + sway,
            y = cy + Math.sin(angle) * r * 0.8
          if (j === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.strokeStyle = color
        ctx.globalAlpha = 0.36
        ctx.lineWidth = 1.15
        ctx.stroke()
        ctx.globalAlpha = 0.075
        ctx.lineWidth = 8
        ctx.stroke()
      }
      for (let i = 0; i < 24; i++) {
        const z = (i / 24 + t * 0.06) % 1,
          r = 8 + Math.pow(z, 1.8) * outer
        const angle = ((i % 18) / 18) * Math.PI * 2 + z * 4.4 + t * 0.18
        ctx.globalAlpha = Math.sin(z * Math.PI) * 0.9
        ctx.fillStyle = '#fff1df'
        ctx.beginPath()
        ctx.arc(
          cx + Math.cos(angle) * r,
          cy + Math.sin(angle) * r * 0.8,
          1.2,
          0,
          Math.PI * 2,
        )
        ctx.fill()
      }
      const burst = t - pulse
      if (burst >= 0 && burst < 2) {
        ctx.strokeStyle = '#ffead1'
        ctx.globalAlpha = (1 - burst / 2) * 0.5
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.ellipse(
          cx,
          cy,
          Math.max(1, burst * outer * 0.6),
          Math.max(1, burst * outer * 0.48),
          0,
          0,
          Math.PI * 2,
        )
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
