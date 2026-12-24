import { useEffect, useRef, type HTMLAttributes } from 'react'

// Independent Canvas study of spiral geometry.
interface Props extends HTMLAttributes<HTMLDivElement> {
  colors?: string[]
  lines?: number
  layers?: number
  twist?: number
  speed?: number
  spin?: number
  glow?: number
  grain?: number
  paused?: boolean
  intro?: boolean
  mouseInteraction?: boolean
  clickBurst?: boolean
  dpr?: number
}

export default function LineSpiral({
  colors = ['#fff1db', '#ff9a52', '#b83e1a'],
  lines = 5,
  layers = 3,
  twist = 1,
  speed = 0.7,
  spin = 0.2,
  glow = 1,
  grain = 0.08,
  paused = false,
  intro = true,
  mouseInteraction = true,
  clickBurst = true,
  dpr = 1.25,
  className,
  style,
  ...rest
}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  // Compared by value, so a new array with the same colours does not restart it
  const colorKey = colors.join()
  useEffect(() => {
    const el = canvas.current!
    const context = el.getContext('2d')
    if (!context) return
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0,
      start = performance.now(),
      burst = -Infinity
    let px = 0,
      py = 0,
      x = 0,
      y = 0,
      visible = true
    let w = 0,
      h = 0
    const resize = () => {
      w = el.clientWidth
      h = el.clientHeight
      const ratio = Math.min(devicePixelRatio, dpr)
      el.width = Math.max(1, Math.round(w * ratio))
      el.height = Math.max(1, Math.round(h * ratio))
      draw(performance.now())
    }
    const pointer = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect()
      px = (event.clientX - rect.left - w / 2) * 0.12
      py = (event.clientY - rect.top - h / 2) * 0.12
    }
    const leave = () => {
      px = 0
      py = 0
    }
    const click = () => {
      if (clickBurst) burst = performance.now()
    }
    function draw(now: number) {
      if (!context || !w || !h) return
      const t = paused || media.matches ? 0 : (now - start) / 1000
      x += (px - x) * 0.08
      y += (py - y) * 0.08
      context.setTransform(el.width / w, 0, 0, el.height / h, 0, 0)
      context.fillStyle = '#100d0e'
      context.fillRect(0, 0, w, h)
      const scale = Math.hypot(w, h) * 0.57
      const pulse = Math.max(0, 1 - (now - burst) / 1100)
      const palette = colorKey ? colorKey.split(',') : ['#ff9a52']
      const cx = w / 2 + x,
        cy = h / 2 + y
      context.globalAlpha = intro && !media.matches && !paused ? Math.min(1, t * 1.5 + 0.2) : 1
      context.lineCap = 'round'
      for (let arm = 0; arm < Math.max(1, lines); arm++) {
        for (let layer = 0; layer < Math.max(1, layers); layer++) {
          context.beginPath()
          for (let n = 0; n <= 180; n++) {
            const q = n / 180
            const radius = scale * q
            const a =
              (arm * Math.PI * 2) / lines +
              q * q * (5 + twist * 7) +
              t * spin +
              layer * 0.075 +
              Math.sin(q * 9 - t * speed) * 0.06
            const xx = cx + Math.cos(a) * radius,
              yy = cy + Math.sin(a) * radius
            if (n === 0) context.moveTo(xx, yy)
            else context.lineTo(xx, yy)
          }
          const color = palette[(arm + layer) % palette.length]
          context.strokeStyle = color
          context.shadowColor = color
          context.shadowBlur = (7 + 14 * pulse) * glow
          context.lineWidth = (layer === 0 ? 1.3 : 0.65) + pulse
          context.stroke()
        }
      }
      context.shadowBlur = 0
      context.globalAlpha = grain * 0.23
      context.fillStyle = '#ffdeb5'
      for (let i = 0; i < 300; i++) {
        context.fillRect((i * 173.17) % w, (i * 97.7) % h, 1, 1)
      }
      context.globalAlpha = 1
    }
    // About 60 frames a second on every display, and none while it is off screen or still
    let next = 0
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop)
      if (!visible || media.matches || now < next - 4) return
      next = Math.max(next + 1000 / 60, now - 16)
      draw(now)
    }
    const observer = new ResizeObserver(resize)
    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    })
    observer.observe(el)
    viewport.observe(el)
    if (mouseInteraction) {
      el.addEventListener('pointermove', pointer)
      el.addEventListener('pointerleave', leave)
    }
    el.addEventListener('pointerdown', click)
    resize()
    frame = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      viewport.disconnect()
      el.removeEventListener('pointermove', pointer)
      el.removeEventListener('pointerleave', leave)
      el.removeEventListener('pointerdown', click)
    }
  }, [
    colorKey,
    lines,
    layers,
    twist,
    speed,
    spin,
    glow,
    grain,
    paused,
    intro,
    mouseInteraction,
    clickBurst,
    dpr,
  ])
  return (
    <div {...rest} className={className} style={{ position: 'absolute', inset: 0, ...style }}>
      <canvas ref={canvas} className="block size-full" aria-hidden="true" />
    </div>
  )
}
