import { useRef } from 'react'
import type { PointerEvent, ReactNode } from 'react'

interface TiltCardProps {
  children: ReactNode
  /** Maximum tilt in degrees */
  maxTilt?: number
  /** How far the content floats above the card, in px */
  depth?: number
  /** Any CSS background for the card */
  background?: string
  className?: string
}

export default function TiltCard({
  children,
  maxTilt = 14,
  depth = 50,
  background = '#29233b',
  className = '',
}: TiltCardProps) {
  const card = useRef<HTMLDivElement>(null)

  // Measured on the still wrapper: the tilting card changes size as it turns,
  // which would feed back into the tilt and make it jitter
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = card.current
    if (!el || e.pointerType === 'touch') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = e.currentTarget.getBoundingClientRect()
    const px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
    const py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))
    el.style.transform = `rotateX(${(0.5 - py) * maxTilt * 2}deg) rotateY(${(px - 0.5) * maxTilt * 2}deg)`
    el.style.setProperty('--gx', `${px * 100}%`)
    el.style.setProperty('--gy', `${py * 100}%`)
  }
  const reset = () => {
    if (card.current) card.current.style.transform = ''
  }

  return (
    <div onPointerMove={onPointerMove} onPointerLeave={reset} className={`group [perspective:900px] ${className}`}>
      <div
        ref={card}
        className="relative h-full transition-transform duration-200 ease-out [transform-style:preserve-3d]"
      >
        {/* Card surface and glare live on a flat back layer */}
        <div
          aria-hidden
          className="absolute inset-0 overflow-hidden rounded-2xl shadow-[0_18px_40px_-18px_rgba(0,0,0,0.55)]"
          style={{ background }}
        >
          <div
            className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background:
                'radial-gradient(circle at var(--gx, 50%) var(--gy, 50%), rgba(255, 255, 255, 0.22), transparent 55%)',
            }}
          />
        </div>
        {/* Content floats above the surface, so it shifts in 3D as the card tilts */}
        <div className="relative h-full p-6" style={{ transform: `translateZ(${depth}px)` }}>
          {children}
        </div>
      </div>
    </div>
  )
}
