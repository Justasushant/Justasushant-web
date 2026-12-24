interface GridLoaderProps {
  color?: string
  /** Square size in px */
  size?: number
  className?: string
}

export default function GridLoader({ color = '#ff7a2e', size = 20, className = '' }: GridLoaderProps) {
  return (
    <div role="status" className={`grid w-fit grid-cols-3 ${className}`} style={{ gap: size * 0.25 }}>
      <style>{`
        @keyframes grid-loader-wave { 0%, 70%, 100% { opacity: 1 } 35% { opacity: 0.3 } }
        @media (prefers-reduced-motion: no-preference) {
          @keyframes grid-loader-wave { 0%, 70%, 100% { transform: scale(1) } 35% { transform: scale(0.15) } }
        }
      `}</style>
      <span className="sr-only">Loading</span>
      {/* Squares shrink in a diagonal wave from the top-left corner */}
      {Array.from({ length: 9 }, (_, i) => (
        <span
          key={i}
          aria-hidden
          style={{
            width: size,
            height: size,
            background: color,
            animation: `grid-loader-wave 1.3s ease-in-out ${-1.3 + ((i % 3) + Math.floor(i / 3)) * 0.1}s infinite`,
          }}
        />
      ))}
    </div>
  )
}
