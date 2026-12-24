import type { CSSProperties, ReactNode } from 'react'

interface BorderBeamCardProps {
  children: ReactNode
  /** One beam per colour. They chase each other around the edge */
  colors?: string[]
  /** Seconds per lap */
  duration?: number
  /** Length of a beam in px */
  length?: number
  /** Border width in px */
  width?: number
  /** Corner radius in px */
  radius?: number
  /** Colour of the card */
  background?: string
  className?: string
}

export default function BorderBeamCard({
  children,
  colors = ['#ff7a2e', '#f4b942'],
  duration = 6,
  length = 110,
  width = 2,
  radius = 18,
  background = '#211a15',
  className = '',
}: BorderBeamCardProps) {
  return (
    <div className={`relative p-6 ${className}`} style={{ background, borderRadius: radius }}>
      <style>{`
        .border-beam { offset-distance: var(--start) }
        @media (prefers-reduced-motion: no-preference) {
          @keyframes border-beam-run { from { offset-distance: 0% } to { offset-distance: 100% } }
        }
      `}</style>
      {/* The mask hides everything except the border, so the beams only show there */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden bg-white/10"
        style={{
          borderRadius: radius,
          padding: width,
          mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
        }}
      >
        {/* Each beam follows the outline itself, at the same speed on every side */}
        {colors.map((color, i) => (
          <span
            key={i}
            className="border-beam absolute left-0 top-0"
            style={
              {
                '--start': `${(i / colors.length) * 100}%`,
                width: length,
                height: length,
                background: `linear-gradient(to left, ${color}, transparent)`,
                offsetPath: `rect(0 auto auto 0 round ${radius}px)`,
                offsetAnchor: '90% 50%',
                animation: `border-beam-run ${duration}s linear ${(-i / colors.length) * duration}s infinite`,
              } as CSSProperties
            }
          />
        ))}
      </div>
      {children}
    </div>
  )
}
