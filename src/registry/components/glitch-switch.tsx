import { Children, useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'

interface GlitchSwitchProps {
  /** Each child is one full-size page */
  children: ReactNode
  /** Glitch length in ms */
  duration?: number
  /** Go to the next page automatically every n ms */
  autoPlay?: number
  className?: string
}

const SLICES = 8

export default function GlitchSwitch({
  children,
  duration = 650,
  autoPlay,
  className = '',
}: GlitchSwitchProps) {
  const pages = Children.toArray(children)
  const { ref, index, go } = usePager(pages.length, duration + 250, autoPlay)
  const [shown, setShown] = useState(0)
  const [glitching, setGlitching] = useState(false)
  const [offsets, setOffsets] = useState<number[]>([])

  // Tear the page into shifting slices, swap it halfway, then snap back
  useEffect(() => {
    if (index === shown) return
    if (reducedMotion()) {
      setShown(index)
      return
    }
    setOffsets(Array.from({ length: SLICES }, () => (Math.random() - 0.5) * 120))
    setGlitching(true)
    const swap = setTimeout(() => setShown(index), duration * 0.45)
    const end = setTimeout(() => setGlitching(false), duration)
    return () => {
      clearTimeout(swap)
      clearTimeout(end)
    }
  }, [index, duration])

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
        @keyframes glitch-switch-flash {
          0%, 100% { filter: none }
          20% { filter: hue-rotate(90deg) saturate(3) }
          40% { filter: invert(1) }
          45% { filter: none }
          70% { filter: contrast(2.2) hue-rotate(-70deg) }
        }
        @keyframes glitch-switch-slice {
          0%, 100% { transform: translateX(0) }
          25% { transform: translateX(var(--dx)) }
          50% { transform: translateX(calc(var(--dx) * -0.6)) }
          75% { transform: translateX(calc(var(--dx) * 0.3)) }
        }
      `}</style>
      <div
        className="size-full"
        style={{ animation: glitching ? `glitch-switch-flash ${duration}ms steps(8) both` : 'none' }}
      >
        {pages[shown]}
        {glitching &&
          offsets.map((dx, i) => (
            <div
              key={i}
              aria-hidden
              inert
              className="absolute inset-0"
              style={
                {
                  '--dx': `${dx}px`,
                  clipPath: `inset(${(i / SLICES) * 100}% 0 ${100 - ((i + 1) / SLICES) * 100}% 0)`,
                  animation: `glitch-switch-slice ${duration}ms steps(6) both`,
                } as CSSProperties
              }
            >
              {pages[shown]}
            </div>
          ))}
      </div>
      {glitching && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-20 mix-blend-overlay"
          style={{
            background:
              'repeating-linear-gradient(0deg, rgba(0,0,0,0.45) 0px, rgba(0,0,0,0.45) 1px, transparent 2px, transparent 4px)',
          }}
        />
      )}
      <PageDots count={pages.length} index={index} onSelect={go} />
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
