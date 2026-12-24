import { useEffect, useRef, type HTMLAttributes } from 'react'

// Independent layered temperature contour study.
type Source = 'bottom' | 'top' | 'left' | 'right' | 'center'
interface Props extends HTMLAttributes<HTMLDivElement> {
  colors?: string[]
  source?: Source
  backgroundColor?: string
  spacing?: number
  spread?: number
  heat?: number
  shimmer?: number
  speed?: number
  grain?: number
  paused?: boolean
  intro?: boolean
  mouseInteraction?: boolean
  clickWave?: boolean
  dpr?: number
}
export default function Heatwave({
  colors = ['#713515', '#c65828', '#f3a85b', '#ffe2ad'],
  source = 'bottom',
  backgroundColor = '#100e0c',
  spacing = 1,
  spread = 1,
  heat = 1,
  shimmer = 0.15,
  speed = 0.7,
  grain = 0.12,
  paused = false,
  intro = true,
  mouseInteraction = true,
  clickWave = true,
  dpr = 1.25,
  className,
  style,
  ...rest
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  // Compared by value, so a new array with the same colours does not restart it
  const colorKey = colors.join()
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0,
      start = performance.now(),
      clickAt = -Infinity,
      pointer = 0,
      offset = 0
    let visible = true,
      w = 0,
      h = 0
    const pointerMove = (e: PointerEvent) => {
      pointer = (e.offsetX / Math.max(1, w) - 0.5) * 0.2
    }
    const pointerLeave = () => {
      pointer = 0
    }
    const click = () => {
      if (clickWave) clickAt = performance.now()
    }
    function draw(now: number) {
      if (!ctx || !w || !h) return
      const t = paused || media.matches ? 0 : (now - start) / 1000
      const pulse = media.matches ? 0 : Math.max(0, 1 - (now - clickAt) / 900)
      offset += (pointer - offset) * 0.06
      ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0)
      ctx.fillStyle = backgroundColor
      ctx.fillRect(0, 0, w, h)
      ctx.save()
      const positions = {
        bottom: [w / 2, h * 1.12, 0],
        top: [w / 2, -h * 0.12, Math.PI],
        left: [-w * 0.1, h / 2, Math.PI / 2],
        right: [w * 1.1, h / 2, -Math.PI / 2],
        center: [w / 2, h / 2, 0],
      }
      const [cx, cy, angle] = positions[source]
      ctx.translate(cx, cy)
      ctx.rotate(angle)
      ctx.scale(spread * 1.7, 1)
      const maxRadius = Math.hypot(w, h) / Math.max(1, spread)
      const gap = Math.max(12, Math.min(w, h) * 0.15 * spacing)
      const phase = (((t * speed * 19) % gap) + gap) % gap
      const palette = colorKey ? colorKey.split(',') : ['#ed7841']
      for (let r = phase; r < maxRadius; r += gap) {
        if (r < 3) continue
        const shift = Math.sin(r * 0.04 - t * speed) * shimmer * 10 + pulse * 9
        ctx.beginPath()
        ctx.ellipse(
          offset * r,
          shift,
          r,
          r * 0.72,
          0,
          source === 'center' ? 0 : Math.PI,
          Math.PI * 2,
        )
        const color =
          palette[Math.min(palette.length - 1, Math.floor((r / maxRadius) * palette.length * 2))]
        ctx.strokeStyle = color
        ctx.globalAlpha =
          Math.min(0.9, 0.27 + heat * 0.18) *
          (intro && !paused && !media.matches ? Math.min(1, t * 2 + 0.35) : 1)
        ctx.shadowColor = color
        ctx.shadowBlur = Math.max(2, 20 * heat)
        ctx.lineWidth = Math.max(2, gap * 0.19)
        ctx.stroke()
        ctx.globalAlpha *= 0.65
        ctx.lineWidth = 2
        ctx.stroke()
      }
      ctx.restore()
      ctx.shadowBlur = 0
      ctx.globalAlpha = grain * 0.24
      ctx.fillStyle = '#fff1c5'
      for (let i = 0; i < 420; i++) ctx.fillRect((i * 163.37) % w, (i * 67.31) % h, 1, 1)
      ctx.globalAlpha = 1
    }
    const resize = () => {
      w = canvas.clientWidth
      h = canvas.clientHeight
      const ratio = Math.min(devicePixelRatio, dpr)
      canvas.width = Math.max(1, Math.round(w * ratio))
      canvas.height = Math.max(1, Math.round(h * ratio))
      draw(performance.now())
    }
    // About 60 frames a second on every display, and none while it is off screen or still
    let next = 0
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop)
      if (!visible || media.matches || now < next - 4) return
      next = Math.max(next + 1000 / 60, now - 16)
      draw(now)
    }
    const size = new ResizeObserver(resize),
      viewport = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
      })
    size.observe(canvas)
    viewport.observe(canvas)
    resize()
    if (mouseInteraction) {
      canvas.addEventListener('pointermove', pointerMove)
      canvas.addEventListener('pointerleave', pointerLeave)
    }
    canvas.addEventListener('pointerdown', click)
    frame = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(frame)
      size.disconnect()
      viewport.disconnect()
      canvas.removeEventListener('pointermove', pointerMove)
      canvas.removeEventListener('pointerleave', pointerLeave)
      canvas.removeEventListener('pointerdown', click)
    }
  }, [
    colorKey,
    source,
    backgroundColor,
    spacing,
    spread,
    heat,
    shimmer,
    speed,
    grain,
    paused,
    intro,
    mouseInteraction,
    clickWave,
    dpr,
  ])
  return (
    <div {...rest} className={className} style={{ position: 'absolute', inset: 0, ...style }}>
      <canvas ref={ref} className="block size-full" aria-hidden="true" />
    </div>
  )
}
