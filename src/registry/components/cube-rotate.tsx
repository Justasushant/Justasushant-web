import { Children, useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

interface CubeRotateProps {
  /** Each child is one full-size page (3 or more works best) */
  children: ReactNode
  /** Rotation length in ms */
  duration?: number
  /** Go to the next page automatically every n ms */
  autoPlay?: number
  className?: string
}

export default function CubeRotate({
  children,
  duration = 1100,
  autoPlay,
  className = '',
}: CubeRotateProps) {
  const pages = Children.toArray(children)
  const count = pages.length
  const { ref, index, go } = usePager(count, duration + 200, autoPlay)
  const [height, setHeight] = useState(0)
  const [zoomed, setZoomed] = useState(false)
  const settled = useRef(0)

  // The pages sit on the faces of a prism, so we need the real height
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(() => setHeight(el.clientHeight))
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref])

  // Pull back while rotating, then push in again
  useEffect(() => {
    if (settled.current === index) return
    settled.current = index
    setZoomed(true)
    const t = setTimeout(() => setZoomed(false), duration / 2)
    return () => clearTimeout(t)
  }, [index, duration])

  const angle = 360 / Math.max(count, 3)
  const depth = height / 2 / Math.tan(Math.PI / Math.max(count, 3))
  const ease = 'cubic-bezier(.65, 0, .35, 1)'

  return (
    <div
      data-pager
      ref={ref}
      role="region"
      aria-label="Pages"
      tabIndex={0}
      className={`relative size-full touch-pan-x overflow-hidden bg-neutral-950 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-400 ${className}`}
      style={{ perspective: '1600px' }}
    >
      <style>{`@media (prefers-reduced-motion: reduce) { [data-pager] * { animation: none !important; transition: none !important } }`}</style>
      <div
        className="size-full"
        style={{
          transform: zoomed ? 'scale(0.78)' : 'scale(1)',
          transition: `transform ${duration / 2}ms ${ease}`,
          transformStyle: 'preserve-3d',
        }}
      >
        <div
          className="relative size-full"
          style={{
            transformStyle: 'preserve-3d',
            transform: `translateZ(${-depth}px) rotateX(${index * angle}deg)`,
            transition: `transform ${duration}ms ${ease}`,
          }}
        >
          {pages.map((page, i) => (
            <div
              key={i}
              inert={i !== index}
              className="absolute inset-0 overflow-hidden [backface-visibility:hidden]"
              style={{ transform: `rotateX(${-i * angle}deg) translateZ(${depth}px)` }}
            >
              {page}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-black"
                style={{ opacity: i === index ? 0 : 0.55, transition: `opacity ${duration}ms` }}
              />
            </div>
          ))}
        </div>
      </div>
      <PageDots count={count} index={index} onSelect={go} />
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

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Pages through with the wheel, swipes, arrow keys or a timer. Ignores input
// while a switch is running, and lets the wheel scroll the surrounding page
// once you're past the first or last page.
function usePager(count: number, cooldown: number, autoPlay?: number) {
  const ref = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const current = useRef(0)
  const locked = useRef(false)
  const unlock = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(
    () => () => {
      clearTimeout(unlock.current)
      locked.current = false
    },
    [],
  )

  const go = useCallback(
    (next: number) => {
      if (locked.current || next < 0 || next >= count || next === current.current) return
      locked.current = true
      current.current = next
      setIndex(next)
      unlock.current = setTimeout(
        () => {
          locked.current = false
        },
        reducedMotion() ? 200 : cooldown,
      )
    },
    [count, cooldown],
  )

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let touchY = 0
    let lastWheel = 0
    const step = (dir: number) => go(current.current + dir)
    const atEdge = (dir: number) =>
      (dir < 0 && current.current === 0) || (dir > 0 && current.current === count - 1)

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      const dir = Math.sign(e.deltaY)
      if (!dir) return
      const now = performance.now()
      const fresh = now - lastWheel > 220
      lastWheel = now
      // Swallow momentum until the gesture ends, including at the final page
      if (locked.current || !fresh) {
        e.preventDefault()
        return
      }
      if (atEdge(dir)) return
      e.preventDefault()
      step(dir)
    }
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0].clientY
    }
    const onTouchEnd = (e: TouchEvent) => {
      const delta = touchY - e.changedTouches[0].clientY
      if (Math.abs(delta) > 40) step(Math.sign(delta))
    }
    const onKey = (e: KeyboardEvent) => {
      const dir = ['ArrowDown', 'PageDown'].includes(e.key)
        ? 1
        : ['ArrowUp', 'PageUp'].includes(e.key)
          ? -1
          : 0
      // Leave the arrow keys to form fields inside a page
      if (!dir || atEdge(dir) || (e.target as Element).closest('input, textarea, select')) return
      e.preventDefault()
      step(dir)
    }

    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('touchstart', onTouchStart, { passive: true })
    el.addEventListener('touchend', onTouchEnd)
    el.addEventListener('keydown', onKey)
    return () => {
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchend', onTouchEnd)
      el.removeEventListener('keydown', onKey)
    }
  }, [count, go])

  useEffect(() => {
    if (!autoPlay) return
    const id = setInterval(() => go((current.current + 1) % count), autoPlay)
    return () => clearInterval(id)
  }, [autoPlay, count, go])

  return { ref, index, go }
}
