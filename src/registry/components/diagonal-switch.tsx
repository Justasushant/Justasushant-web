import { Children, useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

interface DiagonalSwitchProps {
  /** Each child is one full-size page */
  children: ReactNode
  /** Wipe length in ms */
  duration?: number
  /** Colour of the slash that leads the wipe */
  slashColor?: string
  /** Go to the next page automatically every n ms */
  autoPlay?: number
  className?: string
}

// A hard diagonal slash cuts across the screen and the next page wipes in behind it
export default function DiagonalSwitch({
  children,
  duration = 900,
  slashColor = '#f2efe6',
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
      <style>{`@media (prefers-reduced-motion: reduce) { [data-pager] * { animation: none !important; transition: none !important } } @keyframes diagonal-switch-slash { 0% { opacity: 0; transform: translate(-50%, -50%) rotate(-45deg) translateY(-650%) } 12% { opacity: 1 } 88% { opacity: 1 } 100% { opacity: 0; transform: translate(-50%, -50%) rotate(-45deg) translateY(650%) } }`}</style>
      {pages.map((page, i) => (
        <div
          key={i}
          aria-hidden={i > index}
          inert={i !== index}
          className="absolute inset-0"
          style={{
            zIndex: i,
            // A triangle from the top-left corner that grows past the opposite corner
            clipPath:
              i === 0
                ? undefined
                : i <= index
                  ? 'polygon(0 0, 220% 0, 0 220%)'
                  : 'polygon(0 0, 0 0, 0 0)',
            transition: `clip-path ${duration}ms cubic-bezier(.7, 0, .2, 1)`,
          }}
        >
          {page}
        </div>
      ))}
      {/* The slash: a thin solid bar that crosses the screen with the wipe, then fades */}
      <div
        key={index}
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 z-40 h-[1.6%] w-[300%]"
        style={{
          background: slashColor,
          opacity: 0,
          animation: index
            ? `diagonal-switch-slash ${duration}ms cubic-bezier(.7, 0, .2, 1) forwards`
            : 'none',
        }}
      />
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
