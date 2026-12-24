import { useId } from 'react'
import type { CSSProperties } from 'react'

interface MorphLoaderProps {
  /** The centre drop takes the first colour, the circling drops take turns */
  colors?: string[]
  /** Size in px */
  size?: number
  className?: string
}

// Drops that circle a centre one, melting into it and pulling apart again.
// The "goo" is an SVG filter: blur everything, then sharpen the edges back up.
export default function MorphLoader({
  colors = ['#ff7a2e', '#f4b942'],
  size = 72,
  className = '',
}: MorphLoaderProps) {
  const id = `morph-loader-${useId().replace(/[^a-z0-9]/gi, '')}`
  const blob = size * 0.36

  return (
    <div role="status" className={`relative ${className}`} style={{ width: size * 1.5, height: size * 1.5 }}>
      <svg aria-hidden className="absolute size-0">
        <filter id={id}>
          <feGaussianBlur in="SourceGraphic" stdDeviation={size / 13} />
          <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" />
        </filter>
      </svg>
      <style>{`
        @keyframes morph-loader-orbit { 0%, 100% { opacity: 0.3 } 50% { opacity: 1 } }
        @media (prefers-reduced-motion: no-preference) {
          @keyframes morph-loader-orbit {
            0% { transform: rotate(var(--a)) translateX(0) }
            50% { transform: rotate(calc(var(--a) + 180deg)) translateX(var(--r)) }
            100% { transform: rotate(calc(var(--a) + 360deg)) translateX(0) }
          }
        }
      `}</style>
      <span className="sr-only">Loading</span>
      <div aria-hidden className="relative size-full" style={{ filter: `url(#${id})` }}>
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className="absolute left-1/2 top-1/2 rounded-full"
            style={
              {
                width: blob,
                height: blob,
                margin: -blob / 2,
                '--a': `${i * 90}deg`,
                '--r': `${size * 0.46}px`,
                background: colors[(i + 1) % colors.length],
                animation: `morph-loader-orbit 2.4s cubic-bezier(.6,0,.4,1) ${-2.4 + i * 0.14}s infinite`,
              } as CSSProperties
            }
          />
        ))}
        <span
          className="absolute left-1/2 top-1/2 rounded-full"
          style={{ width: blob * 1.3, height: blob * 1.3, margin: -blob * 0.65, background: colors[0] }}
        />
      </div>
    </div>
  )
}
