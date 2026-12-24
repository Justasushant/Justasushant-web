import type { CSSProperties } from 'react'

interface MeteorsProps {
  count?: number
  color?: string
  /** Length of a tail in px */
  length?: number
  /** Direction of the fall in degrees. 90 is straight down */
  angle?: number
  className?: string
}

// The same "random" number for the same meteor every time, so the server and
// the browser draw the same sky
const random = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453
  return x - Math.floor(x)
}

export default function Meteors({
  count = 18,
  color = '#fff6e0',
  length = 150,
  angle = 145,
  className = '',
}: MeteorsProps) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <style>{`
        .meteor { opacity: 0 }
        @media (prefers-reduced-motion: no-preference) {
          @keyframes meteors-fall {
            0% { transform: rotate(var(--angle)) translateX(-20vmax); opacity: 0 }
            8% { opacity: 1 }
            45% { opacity: 1 }
            60%, 100% { transform: rotate(var(--angle)) translateX(110vmax); opacity: 0 }
          }
        }
        /* Without motion a few of them hang in the sky */
        @media (prefers-reduced-motion: reduce) {
          .meteor:nth-of-type(3n) { opacity: 0.8; transform: rotate(var(--angle)) translateX(30vmax) }
        }
      `}</style>
      {Array.from({ length: count }, (_, i) => {
        const duration = 3 + random(i + 1) * 5
        // Bigger ones look closer, so they are brighter too
        const near = 0.4 + random(i + 51) * 0.6
        return (
          <span
            key={i}
            className="meteor absolute origin-right rounded-full"
            style={
              {
                '--angle': `${angle}deg`,
                left: `${random(i + 101) * 150 - (angle > 90 ? 0 : 50)}%`,
                top: `${random(i + 151) * 50 - 30}%`,
                width: length * near,
                height: 3 * near,
                background: `linear-gradient(to right, transparent, color-mix(in srgb, ${color} ${near * 100}%, transparent))`,
                // Negative delays: some are already on their way when the page opens
                animation: `meteors-fall ${duration}s linear ${-random(i + 201) * duration}s infinite`,
              } as CSSProperties
            }
          />
        )
      })}
    </div>
  )
}
