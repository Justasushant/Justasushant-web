import { Children, useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'

interface TearSwitchProps {
  /** Each child is one full-size page */
  children: ReactNode
  /** How long the torn pieces take to blow away, in ms */
  duration?: number
  /** How hard the wind blows the pieces, 0 – 1 */
  wind?: number
  /** Go to the next page automatically every n ms */
  autoPlay?: number
  className?: string
}

interface Tear {
  from: number
  id: number
  left: string
  right: string
  // Where each piece flies off to
  flight: [string, string]
}

// A jagged line from top to bottom, starting somewhere random
function tearLine() {
  const start = 25 + Math.random() * 50
  const lean = (Math.random() - 0.5) * 30
  const points: string[] = []
  for (let y = 0; y <= 100; y += 5) {
    const x = start + (lean * y) / 100 + (Math.random() - 0.5) * 7
    points.push(`${x.toFixed(1)}% ${y}%`)
  }
  return points
}

// The page rips in two from a random spot, and the wind blows both halves away
export default function TearSwitch({
  children,
  duration = 1300,
  wind = 0.7,
  autoPlay,
  className = '',
}: TearSwitchProps) {
  const pages = Children.toArray(children)
  const count = pages.length
  const { ref, index, go } = usePager(count, duration * 0.7, autoPlay)
  const [tears, setTears] = useState<Tear[]>([])
  const shown = useRef(0)

  useEffect(() => {
    if (index === shown.current) return
    const from = shown.current
    shown.current = index
    if (reducedMotion()) return
    const line = tearLine()
    const up = -20 - Math.random() * 40
    const tear: Tear = {
      from,
      id: Math.random(),
      left: `polygon(0 0, ${line.join(', ')}, 0 100%)`,
      right: `polygon(${line.join(', ')}, 100% 100%, 100% 0)`,
      flight: [
        `translate(${-70 * wind - 20}%, ${up}%) rotate(${-25 * wind - 10}deg)`,
        `translate(${90 * wind + 20}%, ${up - 20}%) rotate(${35 * wind + 10}deg)`,
      ],
    }
    setTears((t) => [...t, tear])
  }, [index, wind])

  return (
    <div
      data-pager
      ref={ref}
      role="region"
      aria-label="Pages"
      tabIndex={0}
      className={`relative size-full touch-pan-x overflow-hidden bg-neutral-950 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-400 ${className}`}
    >
      <style>{`
        @media (prefers-reduced-motion: reduce) { [data-pager] * { animation: none !important; transition: none !important } }
        @keyframes tear-switch-fly {
          0% { transform: none }
          12% { transform: var(--rip) }
          70% { opacity: 1 }
          100% { transform: var(--to); opacity: 0 }
        }
      `}</style>
      <div className="absolute inset-0">{pages[index]}</div>
      {tears.map((tear) =>
        [tear.left, tear.right].map((clip, side) => (
          <div
            key={`${tear.id}-${side}`}
            aria-hidden
            inert
            className="absolute inset-0 z-10"
            style={{ filter: 'drop-shadow(0 0 1.5px #f2efe6) drop-shadow(6px 10px 14px rgba(0,0,0,0.45))' }}
          >
            <div
              className="absolute inset-0"
              // Both halves land together, so the second one clears the pair
              onAnimationEnd={(e) => {
                if (side && e.target === e.currentTarget) setTears((t) => t.filter((x) => x.id !== tear.id))
              }}
              style={
                {
                  clipPath: clip,
                  // First the rip opens a crack, then the wind takes it
                  '--rip': `translateX(${side ? 2 : -2}%) rotate(${side ? 1 : -1}deg)`,
                  '--to': tear.flight[side],
                  transformOrigin: side ? '100% 0' : '0 100%',
                  animation: `tear-switch-fly ${duration}ms cubic-bezier(.5, 0, .7, .4) forwards`,
                } as CSSProperties
              }
            >
              {pages[tear.from]}
            </div>
          </div>
        )),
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
