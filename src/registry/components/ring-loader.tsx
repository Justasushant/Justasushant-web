interface RingLoaderProps {
  color?: string
  /** Size in px */
  size?: number
  /** Stroke width in px */
  thickness?: number
  className?: string
}

// The arc grows and shrinks while the whole ring turns
export default function RingLoader({
  color = '#ff7a2e',
  size = 72,
  thickness = 7,
  className = '',
}: RingLoaderProps) {
  // Everything is measured in px, so the stroke stays true at any size
  const stroke = Math.min(thickness, size / 2)
  const circle = { cx: size / 2, cy: size / 2, r: (size - stroke) / 2, fill: 'none', stroke: color, strokeWidth: stroke }
  return (
    <div role="status" className={`inline-block ${className}`}>
      <span className="sr-only">Loading</span>
      <svg
        aria-hidden
        width={size}
        height={size}
        className="block"
        style={{ animation: 'ring-loader-rotate 1.8s linear infinite' }}
      >
        <style>{`
          @keyframes ring-loader-rotate { 50% { opacity: 0.4 } }
          @media (prefers-reduced-motion: no-preference) {
            @keyframes ring-loader-rotate { to { transform: rotate(360deg) } }
            @keyframes ring-loader-dash {
              0% { stroke-dasharray: 2 100; stroke-dashoffset: 0 }
              50% { stroke-dasharray: 72 100; stroke-dashoffset: -26 }
              100% { stroke-dasharray: 72 100; stroke-dashoffset: -98 }
            }
          }
        `}</style>
        <circle {...circle} strokeOpacity="0.2" />
        <circle
          {...circle}
          pathLength={100}
          strokeLinecap="round"
          strokeDasharray="60 100"
          style={{ animation: 'ring-loader-dash 1.5s ease-in-out infinite' }}
        />
      </svg>
    </div>
  )
}
