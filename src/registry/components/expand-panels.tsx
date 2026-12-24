import { useState } from 'react'

interface Panel {
  title: string
  subtitle?: string
  /** Address of a picture */
  image?: string
  /** Shown while the picture loads, or instead of one */
  color?: string
}

interface ExpandPanelsProps {
  panels: Panel[]
  /** How much wider the open panel gets than the others */
  grow?: number
  className?: string
}

export default function ExpandPanels({ panels, grow = 5, className = '' }: ExpandPanelsProps) {
  const [active, setActive] = useState(0)

  return (
    <div className={`flex h-80 w-full max-w-3xl gap-2 ${className}`}>
      {panels.map((panel, i) => {
        const open = active === i
        return (
          <button
            key={i}
            type="button"
            aria-pressed={open}
            aria-label={panel.subtitle ? `${panel.title}, ${panel.subtitle}` : panel.title}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}
            onFocus={() => setActive(i)}
            onClick={() => setActive(i)}
            className="relative min-w-12 cursor-pointer overflow-hidden rounded-xl bg-cover bg-center text-left text-white transition-[flex-grow] duration-500 ease-[cubic-bezier(.65,0,.35,1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current motion-reduce:transition-none"
            style={{
              flexGrow: open ? grow : 1,
              flexBasis: 0,
              backgroundColor: panel.color ?? '#3a2f27',
              backgroundImage: panel.image ? `url("${panel.image}")` : undefined,
            }}
          >
            <span className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/65 to-transparent" />
            {/* Closed: the name reads up the side */}
            <span
              className={`absolute bottom-4 left-1/2 -translate-x-1/2 rotate-180 whitespace-nowrap text-sm font-semibold transition-opacity duration-300 [writing-mode:vertical-rl] ${
                open ? 'opacity-0' : 'opacity-100 delay-150'
              }`}
            >
              {panel.title}
            </span>
            {/* Open: the full caption */}
            <span
              className={`absolute bottom-4 left-5 whitespace-nowrap transition-opacity duration-300 ${
                open ? 'opacity-100 delay-150' : 'opacity-0'
              }`}
            >
              <span className="block text-2xl font-semibold tracking-tight">{panel.title}</span>
              {panel.subtitle && <span className="block text-sm text-white/85">{panel.subtitle}</span>}
            </span>
          </button>
        )
      })}
    </div>
  )
}
