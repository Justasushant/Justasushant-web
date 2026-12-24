import type { ButtonHTMLAttributes, CSSProperties } from 'react'

interface LiquidButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Colour of the liquid */
  color?: string
  /** Text colour once the liquid has filled the button */
  fillTextColor?: string
}

// On hover or keyboard focus, liquid rises inside the button with a rolling wave on top
export default function LiquidButton({
  children,
  color = '#1f5f8b',
  fillTextColor = '#f3ece1',
  className = '',
  style,
  ...props
}: LiquidButtonProps) {
  return (
    <button
      type="button"
      className={`group relative cursor-pointer overflow-hidden rounded-full border-2 px-8 py-3.5 font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current ${className}`}
      style={{ borderColor: color, color, '--fill-text': fillTextColor, ...style } as CSSProperties}
      {...props}
    >
      <style>{`@media (prefers-reduced-motion: no-preference) { @keyframes liquid-button-wave { to { transform: translateX(-50%) } } }`}</style>
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-[160%] translate-y-[85%] transition-transform duration-700 ease-[cubic-bezier(.3,1.4,.5,1)] group-hover:translate-y-[25%] group-focus-visible:translate-y-[25%] motion-reduce:transition-none"
      >
        {/* Two waves moving at different speeds make the surface look wet */}
        {[
          { opacity: 0.45, seconds: 3.4 },
          { opacity: 1, seconds: 2.2 },
        ].map((wave) => (
          <svg
            key={wave.seconds}
            viewBox="0 0 200 20"
            preserveAspectRatio="none"
            className="absolute -top-2 left-0 h-3 w-[200%]"
            style={{ animation: `liquid-button-wave ${wave.seconds}s linear infinite`, opacity: wave.opacity }}
          >
            <path d="M0 10 Q25 0 50 10 T100 10 T150 10 T200 10 V20 H0z" fill={color} />
          </svg>
        ))}
        <span className="absolute inset-0 top-0.5" style={{ background: color }} />
      </span>
      <span className="relative z-10 transition-colors duration-300 group-hover:text-[var(--fill-text)] group-hover:delay-150 group-focus-visible:text-[var(--fill-text)]">
        {children}
      </span>
    </button>
  )
}
