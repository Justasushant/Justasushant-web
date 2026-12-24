import type { ButtonHTMLAttributes } from 'react'

interface GlowBorderButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Colours around the border. Repeat the first one at the end for a seamless loop */
  colors?: string[]
  /** Seconds per turn */
  duration?: number
  /** Fill colour of the button */
  background?: string
}

export default function GlowBorderButton({
  children,
  colors = ['#ff5b14', '#ffd9a0', '#5c2410', '#ff5b14'],
  duration = 4,
  background = '#1a0e08',
  className = '',
  ...props
}: GlowBorderButtonProps) {
  return (
    <button
      type="button"
      className={`relative inline-flex cursor-pointer overflow-hidden rounded-full p-0.5 transition-transform focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current active:scale-95 ${className}`}
      {...props}
    >
      <style>{`@media (prefers-reduced-motion: no-preference) { @keyframes glow-border-spin { to { rotate: 360deg } } }`}</style>
      <span
        aria-hidden
        className="absolute left-1/2 top-1/2 aspect-square w-[110%] -translate-x-1/2 -translate-y-1/2"
        style={{
          background: `conic-gradient(${colors.join(', ')})`,
          animation: `glow-border-spin ${duration}s linear infinite`,
        }}
      />
      <span
        className="relative inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-medium text-[#f3ece1]"
        style={{ background }}
      >
        {children}
      </span>
    </button>
  )
}
