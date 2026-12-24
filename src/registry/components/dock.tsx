import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

interface DockItem {
  label: string
  icon: ReactNode
  /** Tile colour, any CSS colour */
  color?: string
  /** Shows a small dot under the icon, like a running app */
  active?: boolean
  onClick?: () => void
}

interface DockProps {
  items: DockItem[]
  /** Icon size in px when not magnified. Shrinks to fit a narrow screen */
  size?: number
  /** How big the hovered icon gets (1.8 = 180%) */
  magnification?: number
  /** How far from the cursor icons still grow, in px */
  distance?: number
  className?: string
}

const GAP = 10
const PADDING = 10

export default function Dock({
  items,
  size: wanted = 48,
  magnification = 1.7,
  distance = 120,
  className = '',
}: DockProps) {
  const ref = useRef<HTMLDivElement>(null)
  // Where the pointer is on screen, or null when it has left
  const pointer = useRef<number | null>(null)
  const scales = useRef(items.map(() => 1))
  const wake = useRef(() => {})
  const [, redraw] = useState(0)
  const [size, setSize] = useState(wanted)
  const [bouncing, setBouncing] = useState<number | null>(null)
  const [hovered, setHovered] = useState<number | null>(null)
  const count = items.length

  useEffect(() => {
    const parent = ref.current?.parentElement
    if (!parent) return
    const fit = () => {
      const room = (parent.clientWidth - 24 - PADDING * 2 - GAP * (count - 1)) / count
      setSize(Math.max(20, Math.min(wanted, Math.floor(room))))
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(parent)
    return () => observer.disconnect()
  }, [wanted, count])

  // Ease every icon toward its target scale each frame, so growing feels springy
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const restWidth = PADDING * 2 + count * size + GAP * (count - 1)
    let raf = 0
    let last = 0
    const tick = (now: number) => {
      const el = ref.current
      if (!el) return
      const ease = 1 - Math.pow(0.78, Math.min(3, (now - last) / 16.7))
      last = now
      // The dock widens as icons grow, so map the pointer back to the resting layout
      const r = el.getBoundingClientRect()
      const x = pointer.current === null ? null : ((pointer.current - r.left) / r.width) * restWidth
      let moving = false
      scales.current = Array.from({ length: count }, (_, i) => {
        const current = scales.current[i] ?? 1
        let goal = 1
        if (x !== null && !still) {
          const center = PADDING + i * (size + GAP) + size / 2
          const t = Math.max(0, 1 - Math.abs(x - center) / distance)
          // A cosine falloff gives a rounder bulge than a straight line
          goal = 1 + (magnification - 1) * (0.5 - Math.cos(t * Math.PI) / 2)
        }
        const next = current + (goal - current) * ease
        if (Math.abs(goal - next) < 0.002) return goal
        moving = true
        return next
      })
      redraw((f) => f + 1)
      raf = moving ? requestAnimationFrame(tick) : 0
    }
    wake.current = () => {
      if (raf) return
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }
    return () => cancelAnimationFrame(raf)
  }, [count, size, magnification, distance])

  const move = (x: number | null) => {
    pointer.current = x
    wake.current()
  }

  return (
    <div
      ref={ref}
      onPointerMove={(e) => e.pointerType !== 'touch' && move(e.clientX)}
      onPointerLeave={() => {
        move(null)
        setHovered(null)
      }}
      className={`flex w-fit items-end rounded-[22px] border border-white/15 bg-[#2a211b] ${className}`}
      style={{ gap: GAP, padding: PADDING, height: size + PADDING * 2 }}
    >
      <style>{`@media (prefers-reduced-motion: no-preference) { @keyframes dock-bounce { 0%, 100% { transform: translateY(0) } 30% { transform: translateY(-38%) } 55% { transform: translateY(0) } 75% { transform: translateY(-12%) } } }`}</style>
      {items.map((item, i) => {
        const s = size * (scales.current[i] ?? 1)
        return (
          <div key={item.label} className="relative flex shrink-0 flex-col items-center" style={{ width: s }}>
            <span
              aria-hidden
              className={`pointer-events-none absolute whitespace-nowrap rounded-lg bg-[#f3ece1] px-2.5 py-1 text-xs font-medium text-[#1a0e08] transition-all duration-200 ${
                hovered === i ? 'opacity-100' : 'translate-y-1 opacity-0'
              }`}
              style={{ bottom: s + 12 }}
            >
              {item.label}
            </span>
            <button
              type="button"
              onClick={() => {
                setBouncing(i)
                item.onClick?.()
              }}
              onAnimationEnd={() => setBouncing(null)}
              onPointerEnter={(e) => e.pointerType !== 'touch' && setHovered(i)}
              onFocus={(e) => e.currentTarget.matches(':focus-visible') && setHovered(i)}
              onBlur={() => setHovered(null)}
              aria-label={item.label}
              className="grid cursor-pointer place-items-center rounded-[28%] text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              style={{
                width: s,
                height: s,
                background: item.color ?? '#6b5d51',
                animation: bouncing === i ? 'dock-bounce 0.7s ease-out' : undefined,
              }}
            >
              <span className="grid place-items-center [&>svg]:size-full" style={{ width: s * 0.5, height: s * 0.5 }}>
                {item.icon}
              </span>
            </button>
            {item.active && <span className="absolute -bottom-[7px] size-1 rounded-full bg-white/70" />}
          </div>
        )
      })}
    </div>
  )
}
