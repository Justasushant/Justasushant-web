interface PulseLoaderProps {
  color?: string
  /** Width in px */
  size?: number
  className?: string
}

// A heartbeat line tracing across a monitor, fading out behind itself
const BEAT = 'M0 20 H34 L39 20 L43 9 L48 31 L54 3 L60 27 L64 20 H120'

export default function PulseLoader({ color = '#ff7a2e', size = 200, className = '' }: PulseLoaderProps) {
  return (
    <div role="status" className={`inline-block ${className}`}>
      <span className="sr-only">Loading</span>
      <svg aria-hidden viewBox="0 0 120 34" width={size} height={(size / 120) * 34} className="block overflow-visible">
        <style>{`
          @keyframes pulse-loader-trace { from { stroke-dashoffset: 40 } to { stroke-dashoffset: -100 } }
          @media (prefers-reduced-motion: reduce) { @keyframes pulse-loader-trace { from { stroke-dashoffset: -30 } 50% { opacity: 0.3 } to { stroke-dashoffset: -30 } } }
        `}</style>
        <path d={BEAT} fill="none" stroke={color} strokeOpacity="0.2" strokeWidth="2" strokeLinejoin="round" />
        {/* A long faint tail and a short solid head on the same line */}
        {[
          { length: 40, opacity: 0.4, width: 2.2 },
          { length: 14, opacity: 1, width: 3 },
        ].map(({ length, opacity, width }) => (
          <path
            key={length}
            d={BEAT}
            pathLength={100}
            fill="none"
            stroke={color}
            strokeOpacity={opacity}
            strokeWidth={width}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={`${length} 200`}
            style={{
              animation: 'pulse-loader-trace 1.6s linear infinite',
              // Offset by the length difference so both heads line up
              animationDelay: `${((length - 40) / 140) * 1.6}s`,
            }}
          />
        ))}
      </svg>
    </div>
  )
}
