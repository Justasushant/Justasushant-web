interface OrbitLoaderProps {
  color?: string
  /** Size in px */
  size?: number
  className?: string
}

// An atom: three tilted orbits, each with an electron racing around it
const ORBIT = 'M40 0 A40 14 0 1 1 -40 0 A40 14 0 1 1 40 0'

export default function OrbitLoader({ color = '#ff7a2e', size = 112, className = '' }: OrbitLoaderProps) {
  return (
    <div role="status" className={`inline-block ${className}`}>
      <span className="sr-only">Loading</span>
      <svg aria-hidden viewBox="-50 -50 100 100" width={size} height={size} className="block">
        <style>{`
          .orbit-loader-electron { offset-path: path('${ORBIT}'); offset-rotate: 0deg; offset-distance: 0% }
          @keyframes orbit-loader-core { 50% { opacity: 0.35 } }
          @media (prefers-reduced-motion: no-preference) {
            @keyframes orbit-loader-core { 50% { transform: scale(0.75) } }
            @keyframes orbit-loader-run { to { offset-distance: 100% } }
          }
        `}</style>
        {[0, 60, 120].map((angle, i) => (
          <g key={angle} transform={`rotate(${angle})`}>
            <path d={ORBIT} fill="none" stroke={color} strokeOpacity="0.4" strokeWidth="1.5" />
            <circle
              r="5"
              fill={color}
              className="orbit-loader-electron"
              style={{ animation: `orbit-loader-run ${1.3 + i * 0.25}s linear ${-i * 0.5}s infinite` }}
            />
          </g>
        ))}
        <circle r="8" fill={color} style={{ animation: 'orbit-loader-core 1.2s ease-in-out infinite' }} />
      </svg>
    </div>
  )
}
