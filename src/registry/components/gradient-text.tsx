import type { ReactNode } from 'react'

interface GradientTextProps {
  children: ReactNode
  colors?: string[]
  /** Seconds per loop */
  speed?: number
  className?: string
}

export default function GradientText({
  children,
  colors = ['#ff5b14', '#f4b942', '#ffe3b8', '#d9485f'],
  speed = 8,
  className = '',
}: GradientTextProps) {
  return (
    <span
      className={`inline-block bg-clip-text pb-[0.1em] text-transparent ${className}`}
      style={{
        backgroundImage: `linear-gradient(90deg, ${[...colors, colors[0]].join(', ')})`,
        backgroundSize: '200% auto',
        animation: `gradient-text-flow ${speed}s linear infinite`,
      }}
    >
      <style>{`@media (prefers-reduced-motion: no-preference) { @keyframes gradient-text-flow { to { background-position: 200% center } } }`}</style>
      {children}
    </span>
  )
}
