interface DotsLoaderProps {
  color?: string
  /** Dot size in px */
  size?: number
  className?: string
}

// Three balls bouncing in turn. They squash when they land and stretch as they
// leave the floor, and their shadows shrink as they rise.
export default function DotsLoader({ color = '#ff7a2e', size = 20, className = '' }: DotsLoaderProps) {
  const timing = (i: number) => `0.9s cubic-bezier(.45,0,.55,1) ${-0.9 + i * 0.15}s infinite`
  return (
    <div
      role="status"
      className={`flex items-end ${className}`}
      style={{ gap: size * 0.7, height: size * 4 }}
    >
      <style>{`
        @keyframes dots-loader-bounce { 0%, 100% { opacity: 0.35 } 50% { opacity: 1 } }
        @media (prefers-reduced-motion: no-preference) {
          @keyframes dots-loader-bounce {
            0%, 100% { transform: translateY(0) scale(1.35, 0.65) }
            12% { transform: translateY(-15%) scale(0.85, 1.15) }
            50% { transform: translateY(-260%) scale(1, 1) }
            88% { transform: translateY(-15%) scale(0.85, 1.15) }
          }
          @keyframes dots-loader-shadow {
            0%, 100% { transform: scaleX(1.3); opacity: 0.3 }
            50% { transform: scaleX(0.5); opacity: 0.1 }
          }
        }
      `}</style>
      <span className="sr-only">Loading</span>
      {[0, 1, 2].map((i) => (
        <span key={i} aria-hidden className="flex flex-col items-center">
          <span
            className="rounded-full"
            style={{
              width: size,
              height: size,
              background: color,
              transformOrigin: '50% 100%',
              animation: `dots-loader-bounce ${timing(i)}`,
            }}
          />
          <span
            className="mt-1 rounded-[50%] bg-black opacity-20"
            style={{ width: size, height: size * 0.25, animation: `dots-loader-shadow ${timing(i)}` }}
          />
        </span>
      ))}
    </div>
  )
}
