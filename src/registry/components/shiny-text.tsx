import type { ReactNode } from 'react'

interface ShinyTextProps {
  children: ReactNode
  baseColor?: string
  shineColor?: string
  /** Seconds per sweep */
  speed?: number
  className?: string
}

export default function ShinyText({
  children,
  baseColor = '#a08c7a',
  shineColor = '#fff6e8',
  speed = 3.5,
  className = '',
}: ShinyTextProps) {
  return (
    <span
      className={`inline-block bg-clip-text pb-[0.1em] text-transparent ${className}`}
      style={{
        backgroundImage: `linear-gradient(110deg, ${baseColor} 40%, ${shineColor} 50%, ${baseColor} 60%)`,
        backgroundSize: '250% 100%',
        backgroundPosition: '100% 0',
        animation: `shiny-text-sweep ${speed}s ease-in-out infinite`,
      }}
    >
      {/* Sweeps, then rests for a moment, like light catching metal */}
      <style>{`@media (prefers-reduced-motion: no-preference) { @keyframes shiny-text-sweep { from { background-position: 100% 0 } 70%, to { background-position: 0% 0 } } }`}</style>
      {children}
    </span>
  )
}
