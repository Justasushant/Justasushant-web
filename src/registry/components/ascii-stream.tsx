import { useEffect, useRef } from 'react'

interface Props {
  color?: string
  speed?: number
  className?: string
}

// Original canvas study inspired by React Bits Pro's visual concept. No vendor source.
export default function AsciiStream({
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
      ctx.font = '11px monospace'
      ctx.textAlign = 'center'
      const chars = '.:+*01/<>SUSHANT'
      for (let row = 0; row < 7; row++)
        for (let x = -12; x < w + 12; x += 12) {
          const phase = (x / w) * 6.28 + t * 0.6 + row * 0.3
          const y = h * 0.5 + Math.sin(phase) * h * 0.22 + (row - 3) * 12
          ctx.globalAlpha =
            0.25 + 0.75 * Math.pow((Math.sin(phase + row) + 1) / 2, 2)
          ctx.fillStyle = row % 3 === 0 ? '#ffe6d5' : color
          ctx.fillText(
            chars[
              (Math.floor(x / 12) + row * 7 + Math.floor(t * 3) + 1000) %
                chars.length
            ],
            x,
            y,
          )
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
