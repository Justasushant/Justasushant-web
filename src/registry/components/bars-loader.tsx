interface BarsLoaderProps {
  color?: string
  bars?: number
  /** Height in px */
  size?: number
  className?: string
}

export default function BarsLoader({ color = '#ff7a2e', bars = 5, size = 48, className = '' }: BarsLoaderProps) {
  return (
    <div role="status" className={`flex items-center ${className}`} style={{ height: size, gap: size * 0.12 }}>
      <style>{`
        @keyframes bars-loader-pulse { 0%, 100% { opacity: 0.35 } 50% { opacity: 1 } }
        @media (prefers-reduced-motion: no-preference) {
          @keyframes bars-loader-pulse { 0%, 100% { transform: scaleY(0.3) } 50% { transform: scaleY(1) } }
        }
      `}</style>
      <span className="sr-only">Loading</span>
      {Array.from({ length: bars }, (_, i) => (
        <span
          key={i}
          aria-hidden
          className="h-full"
          style={{
            width: size * 0.16,
            background: color,
            // Negative delays start every bar mid-wave, so there is no still first second
            animation: `bars-loader-pulse 1s ease-in-out ${-1 + i * 0.1}s infinite`,
          }}
        />
      ))}
    </div>
  )
}
