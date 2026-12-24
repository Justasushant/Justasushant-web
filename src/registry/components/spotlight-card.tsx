import type { PointerEvent, ReactNode } from 'react'

interface SpotlightCardProps {
  children: ReactNode
  glowColor?: string
  /** Colour of the card */
  background?: string
  /** Radius of the light in px */
  radius?: number
  className?: string
}

export default function SpotlightCard({
  children,
  glowColor = '#ff7a2e',
  background = '#211a15',
  radius = 240,
  className = '',
}: SpotlightCardProps) {
  // The light is two gradients that read these variables, so React never re-renders
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    el.style.setProperty('--x', `${e.clientX - r.left}px`)
    el.style.setProperty('--y', `${e.clientY - r.top}px`)
  }
  const light = (strength: number) =>
    `radial-gradient(${radius}px circle at var(--x, 50%) var(--y, 0%), color-mix(in srgb, ${glowColor} ${strength}%, transparent), transparent 70%)`

  return (
    <div
      onPointerMove={onPointerMove}
      className={`group relative isolate overflow-hidden rounded-2xl p-6 ${className}`}
      style={{ background }}
    >
      {/* Light on the surface */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-focus-within:opacity-100 group-hover:opacity-100"
        style={{ background: light(16) }}
      />
      {/* The edge: a faint line that lights up near the cursor. The mask cuts out the middle */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] bg-white/10 p-[1.5px]"
        style={{ mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)' }}
      >
        <span
          className="absolute inset-0 opacity-0 transition-opacity duration-300 group-focus-within:opacity-100 group-hover:opacity-100"
          style={{ background: light(100) }}
        />
      </span>
      {children}
    </div>
  )
}
