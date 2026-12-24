import { useEffect, useRef, type ReactNode } from 'react'

type Props = {
  src: string
  children?: ReactNode
  className?: string
  paused?: boolean
  density?: number
  dropSize?: number
  fallSpeed?: number
  refraction?: number
  frostBlur?: number
  frostHaze?: number
}
type Drop = { x: number; y: number; size: number; speed: number; phase: number }

// Independent Canvas implementation using clipped, magnified image samples.
export function RaindropShader({
  src,
  children,
  className,
  paused = false,
  density = 0.85,
  dropSize = 1.6,
  fallSpeed = 1,
  refraction = 1.3,
  frostBlur = 8,
  frostHaze = 0.05,
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const image = new Image()
    // The frosted picture, blurred once and reused on every frame
    const frosted = document.createElement('canvas')
    const frost = () => {
      frosted.width = Math.max(1, Math.round(w / 2))
      frosted.height = Math.max(1, Math.round(h / 2))
      const f = frosted.getContext('2d')
      if (!f || !image.naturalWidth) return
      const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight)
      const iw = image.naturalWidth * scale
      const ih = image.naturalHeight * scale
      f.scale(0.5, 0.5)
      f.filter = 'blur(' + frostBlur / 2 + 'px)'
      f.drawImage(image, (w - iw) / 2, (h - ih) / 2, iw, ih)
    }
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const drops: Drop[] = Array.from({ length: Math.round(85 * density) }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: 2 + Math.random() ** 2 * 11,
      speed: 3 + Math.random() * 18,
      phase: Math.random() * Math.PI * 2,
    }))
    let w = 1,
      h = 1,
      frame = 0,
      last = performance.now(),
      visible = true
    const resize = () => {
      w = Math.max(1, canvas.clientWidth)
      h = Math.max(1, canvas.clientHeight)
      const ratio = Math.min(1.5, devicePixelRatio)
      canvas.width = Math.round(w * ratio)
      canvas.height = Math.round(h * ratio)
      frost()
      draw(performance.now())
    }
    function draw(now: number) {
      const delta = Math.min(0.05, (now - last) / 1000)
      last = now
      if (ctx) {
        ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0)
        ctx.clearRect(0, 0, w, h)
        const ready = image.complete && image.naturalWidth > 0
        const scale = ready ? Math.max(w / image.naturalWidth, h / image.naturalHeight) : 1
        const iw = image.naturalWidth * scale,
          ih = image.naturalHeight * scale
        const ix = (w - iw) / 2,
          iy = (h - ih) / 2
        ctx.fillStyle = '#253443'
        ctx.fillRect(0, 0, w, h)
        if (ready) {
          // The sharp picture underneath hides the soft edge that a blur leaves
          ctx.drawImage(image, ix, iy, iw, ih)
          ctx.drawImage(frosted, 0, 0, w, h)
        }
        ctx.fillStyle = 'rgba(230,245,255,' + frostHaze + ')'
        ctx.fillRect(0, 0, w, h)
        for (const drop of drops) {
          const r = drop.size * dropSize
          if (!paused && !media.matches) {
            drop.y += (delta * drop.speed * fallSpeed) / h
            if (drop.y > 1.08) {
              drop.y = -0.08
              drop.x = Math.random()
            }
          }
          const x = drop.x * w + Math.sin(drop.y * 12 + drop.phase) * r * 0.18,
            y = drop.y * h
          ctx.save()
          ctx.beginPath()
          ctx.ellipse(x, y, r * 0.72, r, 0.1, 0, Math.PI * 2)
          ctx.clip()
          if (ready) {
            const zoom = 1 + refraction * 0.25
            ctx.drawImage(image, x + (ix - x) * zoom, y + (iy - y) * zoom, iw * zoom, ih * zoom)
          }
          const glass = ctx.createRadialGradient(x - r * 0.4, y - r * 0.5, 0, x, y, r)
          glass.addColorStop(0, 'rgba(255,255,255,.44)')
          glass.addColorStop(0.45, 'rgba(255,255,255,.02)')
          glass.addColorStop(1, 'rgba(0,0,0,.55)')
          ctx.fillStyle = glass
          ctx.fillRect(x - r, y - r, r * 2, r * 2)
          ctx.restore()
          ctx.strokeStyle = 'rgba(255,255,255,.35)'
          ctx.lineWidth = 0.6
          ctx.beginPath()
          ctx.ellipse(x, y, r * 0.72, r, 0.1, Math.PI, Math.PI * 1.7)
          ctx.stroke()
        }
      }
    }
    // About 60 frames a second, only while it is on screen and something moves
    let next = 0
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop)
      if (!visible || paused || media.matches || now < next - 4) return
      next = Math.max(next + 1000 / 60, now - 16)
      draw(now)
    }
    image.onload = () => {
      frost()
      draw(performance.now())
    }
    image.src = src
    const size = new ResizeObserver(resize),
      viewport = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
      })
    size.observe(canvas)
    viewport.observe(canvas)
    resize()
    frame = requestAnimationFrame(loop)
    return () => {
      image.onload = null
      cancelAnimationFrame(frame)
      size.disconnect()
      viewport.disconnect()
    }
  }, [src, paused, density, dropSize, fallSpeed, refraction, frostBlur, frostHaze])
  return (
    <div
      className={className}
      style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}
    >
      <canvas ref={ref} className="absolute inset-0 size-full" aria-hidden="true" />
      {children && <div className="relative z-10">{children}</div>}
    </div>
  )
}
export default RaindropShader
