interface InfinityLoaderProps {
  color?: string
  /** Width in px */
  size?: number
  className?: string
}

const PATH = 'M25 25 C25 8 45 8 50 25 C55 42 75 42 75 25 C75 8 55 8 50 25 C45 42 25 42 25 25'

// Layers of the comet, from the faint tail to the solid head: [length, opacity, width]
const LAYERS = [
  [34, 0.2, 3],
  [22, 0.4, 3.5],
  [12, 1, 4],
]
const DURATION = 1.8

export default function InfinityLoader({ color = '#ff7a2e', size = 160, className = '' }: InfinityLoaderProps) {
  return (
    <div role="status" className={`inline-block ${className}`}>
      <span className="sr-only">Loading</span>
      <svg aria-hidden viewBox="15 5 70 40" width={size} height={(size / 70) * 40} className="block overflow-visible">
        <style>{`
          @keyframes infinity-loader-run { from { stroke-dashoffset: 0 } to { stroke-dashoffset: -100 } }
          @media (prefers-reduced-motion: reduce) { @keyframes infinity-loader-run { 50% { opacity: 0.3 } } }
        `}</style>
        <path d={PATH} fill="none" stroke={color} strokeOpacity="0.18" strokeWidth="4" />
        {LAYERS.map(([length, opacity, width]) => (
          <path
            key={length}
            d={PATH}
            pathLength={100}
            fill="none"
            stroke={color}
            strokeOpacity={opacity}
            strokeWidth={width}
            strokeLinecap="round"
            strokeDasharray={`${length} ${100 - length}`}
            style={{
              animation: `infinity-loader-run ${DURATION}s linear infinite`,
              // Line every head up with the longest tail's head
              animationDelay: `${(-(LAYERS[0][0] - length) / 100) * DURATION}s`,
            }}
          />
        ))}
      </svg>
    </div>
  )
}
