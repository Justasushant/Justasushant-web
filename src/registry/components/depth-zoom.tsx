import { Children, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

interface DepthZoomProps {
  /** Each child is one full-size page, lined up one behind the other */
  children: ReactNode
  /** Space between pages along the depth axis, in px */
  depth?: number
  /** How smoothly the camera catches up, 0.02 (floaty) – 0.3 (snappy) */
  smoothing?: number
  /** Fly forward automatically every n ms */
  autoPlay?: number
  className?: string
}

// Pages hang one behind another in 3D space. Scrolling flies the camera
// forward through them continuously, like moving through a video.
export default function DepthZoom({
  children,
  depth = 1400,
  smoothing = 0.08,
  autoPlay,
  className = '',
}: DepthZoomProps) {
  const pages = Children.toArray(children)
  const count = pages.length
  const ref = useRef<HTMLDivElement>(null)
  const layers = useRef<(HTMLDivElement | null)[]>([])
  const flyTo = useRef<(page: number) => void>(() => {})
  const [active, setActive] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const max = count - 1
    const clamp = (v: number) => Math.min(max, Math.max(0, v))
    let target = 0
    let pos = 0
    let raf = 0
    let last = 0
    let touchY = 0
    let swipe = 0
    let settle: ReturnType<typeof setTimeout> | undefined

    const draw = () => {
      layers.current.forEach((layer, i) => {
        if (!layer) return
        // 0 = right in front of the camera, positive = further away, negative = behind us
        const d = i - pos
        // Pages fade in from the fog and fade out as they rush past the camera
        const opacity = d < 0 ? Math.max(0, 1 + d * 2.2) : Math.max(0, 1 - d * 0.45)
        layer.style.transform = `translateZ(${-d * depth}px)`
        layer.style.opacity = String(opacity)
        layer.style.filter = d > 0.05 ? `blur(${Math.min(6, d * 3)}px)` : 'none'
        layer.style.visibility = opacity < 0.01 ? 'hidden' : 'visible'
        layer.inert = Math.abs(d) >= 0.5
      })
      setActive(Math.round(pos))
    }

    // Runs only while the camera is moving, at the same speed on any display
    const tick = (now: number) => {
      const step = Math.min(3, (now - last) / 16.7)
      last = now
      pos += (target - pos) * (1 - Math.pow(1 - smoothing, step))
      if (Math.abs(target - pos) < 0.0005) pos = target
      draw()
      raf = pos === target ? 0 : requestAnimationFrame(tick)
    }
    const move = (next: number) => {
      target = clamp(next)
      if (still) {
        pos = target = Math.round(target)
        draw()
      } else if (!raf) {
        last = performance.now()
        raf = requestAnimationFrame(tick)
      }
    }
    // Once the scrolling stops, carry on to the page it was heading for
    const rest = (dir: number) => {
      clearTimeout(settle)
      settle = setTimeout(() => move(dir > 0 ? Math.ceil(target - 0.08) : Math.floor(target + 0.08)), 350)
    }

    const onWheel = (e: WheelEvent) => {
      const delta = e.deltaY * (e.deltaMode === 1 ? 32 : 1)
      const next = clamp(target + delta / 900)
      // Let the page scroll on once you reach either end
      if (next === target) return
      e.preventDefault()
      move(still ? Math.round(target) + Math.sign(delta) : next)
      rest(delta)
    }
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0].clientY
    }
    const onTouchMove = (e: TouchEvent) => {
      if (still) return
      const y = e.touches[0].clientY
      swipe = touchY - y
      move(target + swipe / 400)
      touchY = y
    }
    const onTouchEnd = (e: TouchEvent) => {
      const delta = touchY - e.changedTouches[0].clientY
      if (still && Math.abs(delta) > 40) move(target + Math.sign(delta))
      else rest(swipe)
    }
    const onKey = (e: KeyboardEvent) => {
      const dir = ['ArrowDown', 'PageDown'].includes(e.key) ? 1 : ['ArrowUp', 'PageUp'].includes(e.key) ? -1 : 0
      if (!dir || (e.target as Element).closest('input, textarea, select')) return
      const next = clamp(Math.round(target) + dir)
      if (next === target) return
      e.preventDefault()
      move(next)
    }

    flyTo.current = move
    draw()
    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('touchstart', onTouchStart, { passive: true })
    el.addEventListener('touchmove', onTouchMove, { passive: true })
    el.addEventListener('touchend', onTouchEnd)
    el.addEventListener('keydown', onKey)
    const timer = autoPlay ? setInterval(() => move(target >= max ? 0 : Math.round(target) + 1), autoPlay) : undefined
    return () => {
      cancelAnimationFrame(raf)
      clearInterval(timer)
      clearTimeout(settle)
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchmove', onTouchMove)
      el.removeEventListener('touchend', onTouchEnd)
      el.removeEventListener('keydown', onKey)
    }
  }, [count, depth, smoothing, autoPlay])

  return (
    <div
      ref={ref}
      role="region"
      aria-label="Pages"
      tabIndex={0}
      className={`relative size-full touch-pan-x overflow-hidden bg-neutral-950 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-400 ${className}`}
      style={{ perspective: 1000 }}
    >
      <div className="absolute inset-0" style={{ transformStyle: 'preserve-3d' }}>
        {pages.map((page, i) => (
          <div
            key={i}
            ref={(node) => {
              layers.current[i] = node
            }}
            className="absolute inset-0 will-change-transform"
            style={{ zIndex: count - i }}
          >
            {page}
          </div>
        ))}
      </div>
      <PageDots count={count} index={active} onSelect={(i) => flyTo.current(i)} />
    </div>
  )
}

function PageDots({
  count,
  index,
  onSelect,
}: {
  count: number
  index: number
  onSelect: (i: number) => void
}) {
  return (
    <div className="absolute right-2 top-1/2 z-30 flex -translate-y-1/2 flex-col">
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          aria-label={`Go to page ${i + 1}`}
          aria-current={i === index ? 'step' : undefined}
          onClick={() => onSelect(i)}
          className="group grid size-6 cursor-pointer place-items-center rounded-full focus-visible:outline focus-visible:bg-[#1a0e08] focus-visible:outline-2 focus-visible:outline-white"
        >
          <span
            className={`w-1.5 rounded-full bg-[#1a0e08] shadow-[0_0_0_1.5px_rgba(255,255,255,0.8)] transition-all duration-500 ${
              i === index ? 'h-5' : 'h-1.5 opacity-60 group-hover:opacity-100'
            }`}
          />
        </button>
      ))}
    </div>
  )
}
