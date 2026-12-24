import { useState } from 'react'
import type { ButtonHTMLAttributes, MouseEvent } from 'react'

interface Ripple {
  id: number
  x: number
  y: number
  size: number
}

interface RippleButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  rippleColor?: string
}

export default function RippleButton({
  children,
  rippleColor = '#ffd9c2',
  className = '',
  onClick,
  ...props
}: RippleButtonProps) {
  const [ripples, setRipples] = useState<Ripple[]>([])

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    onClick?.(e)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = e.currentTarget.getBoundingClientRect()
    // A keyboard press has no position, so its ripple starts in the middle
    const x = e.detail ? e.clientX - r.left : r.width / 2
    const y = e.detail ? e.clientY - r.top : r.height / 2
    // Big enough to reach the farthest corner from wherever it starts
    const size = 2 * Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y))
    setRipples((prev) => [...prev, { id: Math.random(), x: x - size / 2, y: y - size / 2, size }])
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`relative cursor-pointer overflow-hidden rounded-xl bg-[#c2410c] px-7 py-3.5 font-medium text-white transition-colors hover:bg-[#a8380b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current ${className}`}
      {...props}
    >
      <style>{`@keyframes ripple-button-grow { from { transform: scale(0); opacity: 1 } to { transform: scale(1); opacity: 0 } }`}</style>
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden
          onAnimationEnd={() => setRipples((prev) => prev.filter((p) => p.id !== r.id))}
          className="pointer-events-none absolute rounded-full"
          style={{
            left: r.x,
            top: r.y,
            width: r.size,
            height: r.size,
            background: `color-mix(in srgb, ${rippleColor} 55%, transparent)`,
            animation: 'ripple-button-grow 0.7s ease-out forwards',
          }}
        />
      ))}
      <span className="relative">{children}</span>
    </button>
  )
}
