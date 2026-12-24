import { Children, useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

interface PanelSwitchProps {
  /** Each child is one full-size page */
  children: ReactNode
  /** Length of the switch in ms */
  duration?: number
  /** Colour of the panel borders */
  ink?: string
  /** Thickness of the panel borders in px */
  border?: number
  /** Colour of the gutters between panels */
  paper?: string
  /** Go to the next page automatically every n ms */
  autoPlay?: number
  className?: string
}

type Point = [number, number]

// A manga page of five panels with slanted gutters. `panel` is the shape with
// gutters around it, `tile` the shape once the gutters have closed (the tiles
// meet exactly), and `from` is where the panel flies in from.
const PANELS: { panel: Point[]; tile: Point[]; from: string }[] = [
  {
    panel: [[0, 0], [58, 0], [54, 46], [0, 46]],
    tile: [[0, 0], [58.8, 0], [54.8, 47], [0, 47]],
    from: 'translate(-30%, -10%)',
  },
  {
    panel: [[59.6, 0], [100, 0], [100, 46], [55.6, 46]],
    tile: [[58.8, 0], [100, 0], [100, 47], [54.8, 47]],
    from: 'translate(20%, -30%)',
  },
  {
    panel: [[0, 48], [34, 48], [31, 100], [0, 100]],
    tile: [[0, 47], [34.8, 47], [31.8, 100], [0, 100]],
    from: 'translate(-25%, 30%)',
  },
  {
    panel: [[35.6, 48], [71, 48], [69, 100], [32.6, 100]],
    tile: [[34.8, 47], [71.8, 47], [69.8, 100], [31.8, 100]],
    from: 'translate(0%, 40%)',
  },
  {
    panel: [[72.6, 48], [100, 48], [100, 100], [70.6, 100]],
    tile: [[71.8, 47], [100, 47], [100, 100], [69.8, 100]],
    from: 'translate(30%, 20%)',
  },
]

// Moves the inner sides of a shape by `by` px (negative makes it smaller). Sides
// on the edge of the page stay where they are.
const shape = (points: Point[], by: number) => {
  const side = (v: number, positive: boolean) =>
    v <= 0 || v >= 100 ? `${v}%` : `calc(${v}% ${positive ? '+' : '-'} ${by}px)`
  return `polygon(${points
    .map(([x, y], i) => `${side(x, i === 1 || i === 2)} ${side(y, i > 1)}`)
    .join(', ')})`
}

// The next page arrives as manga panels: the screen turns to paper, the page
// slams in panel by panel with focus lines flashing, then the gutters close up
export default function PanelSwitch({
  children,
  duration = 1400,
  ink = '#22211f',
  border = 3,
  paper = '#f2efe6',
  autoPlay,
  className = '',
}: PanelSwitchProps) {
  const pages = Children.toArray(children)
  const count = pages.length
  const { ref, index, go } = usePager(count, duration + 200, autoPlay)
  const [from, setFrom] = useState<{ page: number; id: number } | null>(null)
  const shown = useRef(0)

  useEffect(() => {
    if (index === shown.current) return
    const previous = shown.current
    shown.current = index
    if (reducedMotion()) return
    setFrom({ page: previous, id: Math.random() })
    const timer = setTimeout(() => setFrom(null), duration + 40)
    return () => clearTimeout(timer)
  }, [index, duration])

  // Every panel flies in at its own moment and holds. Then all gutters close
  // together, and the border closes with them because it is the ink shape
  // showing around the page shape.
  const keyframes = PANELS.map((p, i) => {
    const start = i * 4
    const close = 'animation-timing-function: cubic-bezier(.6, 0, .2, 1)'
    const steps = (from: string, to: string) =>
      `0%, 76% { clip-path: ${from}; ${close} } 96%, 100% { clip-path: ${to} }`
    return `@keyframes panel-switch-fly-${i} {
      0%, ${start}% { transform: ${p.from} scale(0.9); opacity: 0; animation-timing-function: cubic-bezier(.2, 1.1, .3, 1) }
      ${start + 12}% { opacity: 1 }
      ${start + 30}%, 100% { transform: none; opacity: 1 }
    }
    @keyframes panel-switch-ink-${i} { ${steps(shape(p.panel, 0), shape(p.tile, 0))} }
    @keyframes panel-switch-page-${i} { ${steps(shape(p.panel, -border), shape(p.tile, 1))} }`
  }).join('\n')

  return (
    <div
      data-pager
      ref={ref}
      role="region"
      aria-label="Pages"
      tabIndex={0}
      className={`relative size-full touch-pan-x overflow-hidden bg-neutral-950 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-400 ${className}`}
    >
      <style>{`@media (prefers-reduced-motion: reduce) { [data-pager] * { animation: none !important; transition: none !important } }
        ${keyframes}
        @keyframes panel-switch-paper { 0% { opacity: 0 } 15%, 100% { opacity: 1 } }
        @keyframes panel-switch-lines { 0%, 10% { opacity: 0; transform: scale(1.3) } 25% { opacity: 0.35 } 60%, 100% { opacity: 0; transform: scale(1) } }
      `}</style>
      <div className="absolute inset-0">{pages[from ? from.page : index]}</div>
      {from && (
        <>
          {/* The old page turns to paper, with focus lines flashing across it */}
          <div
            className="absolute inset-0 z-10"
            style={{
              background: paper,
              animation: `panel-switch-paper ${duration}ms linear both`,
            }}
          />
          <div
            aria-hidden
            className="absolute inset-0 z-10"
            style={{
              background: `repeating-conic-gradient(from 0deg at 50% 50%, ${ink} 0deg 1deg, transparent 1deg 6deg)`,
              maskImage: 'radial-gradient(circle, transparent 20%, black 70%)',
              WebkitMaskImage:
                'radial-gradient(circle, transparent 20%, black 70%)',
              animation: `panel-switch-lines ${duration}ms ease-out both`,
            }}
          />
          {PANELS.map((_, i) => (
            <div
              key={`${from.id}-${i}`}
              aria-hidden
              inert
              className="absolute inset-0 z-20"
              style={{ animation: `panel-switch-fly-${i} ${duration}ms linear both` }}
            >
              <div
                className="absolute inset-0"
                style={{
                  background: ink,
                  animation: `panel-switch-ink-${i} ${duration}ms linear both`,
                }}
              />
              <div
                className="absolute inset-0"
                style={{ animation: `panel-switch-page-${i} ${duration}ms linear both` }}
              >
                {pages[index]}
              </div>
            </div>
          ))}
        </>
      )}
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
