import type { ButtonHTMLAttributes } from 'react'

interface ShimmerButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  shimmerColor?: string
  background?: string
}

export default function ShimmerButton({
  children,
  shimmerColor = '#ffffff',
  background = '#1a0e08',
  className = '',
  style,
  ...props
}: ShimmerButtonProps) {
  return (
    <button
      type="button"
      className={`group relative inline-flex cursor-pointer items-center justify-center overflow-hidden rounded-full border border-white/15 px-7 py-3.5 font-medium text-white transition-transform duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current hover:scale-[1.03] active:scale-95 motion-reduce:transition-none ${className}`}
      style={{ background, ...style }}
      {...props}
    >
      <style>{`@keyframes shimmer-button-sweep { from { translate: -100% } 55%, to { translate: 100% } }`}</style>
      <span
        aria-hidden
        className="absolute inset-0 -translate-x-full motion-reduce:hidden"
        style={{
          background: `linear-gradient(110deg, transparent 30%, color-mix(in srgb, ${shimmerColor} 40%, transparent) 50%, transparent 70%)`,
          animation: 'shimmer-button-sweep 3.6s ease-in-out infinite',
        }}
      />
      <span
        aria-hidden
        className="absolute inset-x-4 bottom-0 h-px opacity-60 transition-opacity group-hover:opacity-100"
        style={{ background: `linear-gradient(90deg, transparent, ${shimmerColor}, transparent)` }}
      />
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </button>
  )
}
