import { useEffect, useRef } from 'react'

interface Props {
  color?: string
  speed?: number
  className?: string
}

// Original canvas study inspired by React Bits Pro's visual concept. No vendor source.
export default function SpectralTiles({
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
      const gap = 6,
        size = Math.max(28, w / 11)
      for (let y = -size; y < h + size; y += size + gap)
        for (let x = -size; x < w + size; x += size + gap) {
          const light =
            (Math.sin((x / w) * 5 + t) + Math.cos((y / h) * 5 - t * 0.7) + 2) /
            4
          const glow = ctx.createLinearGradient(x, y, x + size, y + size)
          glow.addColorStop(0, `rgba(255,230,211,${0.04 + light * 0.3})`)
          glow.addColorStop(
            1,
            color +
              Math.round(20 + light * 110)
                .toString(16)
                .padStart(2, '0'),
          )
          ctx.fillStyle = glow
          ctx.beginPath()
          ctx.roundRect(x, y, size, size, 5)
          ctx.fill()
          ctx.strokeStyle = `rgba(255,255,255,${light * 0.25})`
          ctx.lineWidth = 0.6
          ctx.stroke()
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
