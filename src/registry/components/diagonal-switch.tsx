import { Children, Fragment, useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

interface DiagonalSwitchProps {
  /** Each child is one full-size page */
  children: ReactNode
  /** Wipe length in ms */
  duration?: number
  /** Colour of the slash that leads the wipe */
  slashColor?: string
  /** Thickness of the slash in px */
  slashWidth?: number
  /** Go to the next page automatically every n ms */
  autoPlay?: number
  className?: string
}

// A diagonal strip whose far side lies `at` along both edges. At 0% it is still
// just outside the top-left corner.
const band = (at: string, width: number) => {
  // Measured along the page's edges, so a 45 degree strip is this much wider
  const back = `calc(${at} - ${(width * 1.41).toFixed(1)}px)`
  const front = `calc(${at} + 0px)`
  return `polygon(${back} 0%, ${front} 0%, 0% ${front}, 0% ${back})`
}

// A hard diagonal slash cuts across the screen and the next page wipes in behind it
export default function DiagonalSwitch({
  children,
  duration = 900,
  slashColor = '#1a0e08',
  slashWidth = 10,
  autoPlay,
  className = '',
}: DiagonalSwitchProps) {
  const pages = Children.toArray(children)
  const count = pages.length
  const { ref, index, go } = usePager(count, duration + 150, autoPlay)

  return (
    <div
      data-pager
      ref={ref}
      role="region"
      aria-label="Pages"
      tabIndex={0}
      className={`relative size-full touch-pan-x overflow-hidden bg-neutral-950 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-400 ${className}`}
    >
      <style>{`@media (prefers-reduced-motion: reduce) { [data-pager] * { animation: none !important; transition: none !important } }`}</style>
      {pages.map((page, i) => {
        const open = i <= index
        const transition = `clip-path ${duration}ms cubic-bezier(.7, 0, .2, 1)`
        return (
          <Fragment key={i}>
            <div
              aria-hidden={!open}
              inert={i !== index}
              className="absolute inset-0"
              style={{
                zIndex: i,
                // A triangle from the top-left corner that grows past the opposite corner
                clipPath:
                  i === 0
                    ? undefined
                    : open
                      ? 'polygon(0% 0%, 220% 0%, 0% 220%)'
                      : 'polygon(0% 0%, 0% 0%, 0% 0%)',
                transition,
              }}
            >
              {page}
            </div>
            {/* The slash: a band on the wipe's own edge, moved by the same transition.
                It starts and ends outside the page, so nothing is left behind. */}
            {i > 0 && (
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{
                  zIndex: i,
                  background: slashColor,
                  clipPath: band(open ? '220%' : '0%', slashWidth),
                  transition,
                }}
              />
            )}
          </Fragment>
        )
      })}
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
