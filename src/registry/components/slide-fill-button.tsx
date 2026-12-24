import type { ButtonHTMLAttributes, CSSProperties } from 'react'

interface SlideFillButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  fillColor?: string
  /** Text colour once the fill has risen */
  fillTextColor?: string
}

export default function SlideFillButton({
  children,
  fillColor = '#ff7a2e',
  fillTextColor = '#1a0e08',
  className = '',
  style,
  ...props
}: SlideFillButtonProps) {
  return (
    <button
      type="button"
      className={`group relative cursor-pointer overflow-hidden rounded-full border border-current px-7 py-3.5 font-medium text-[#f3ece1] transition-colors duration-500 hover:border-[var(--fill)] hover:text-[var(--fill-text)] focus-visible:border-[var(--fill)] focus-visible:text-[var(--fill-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fill)] motion-reduce:transition-none ${className}`}
      style={{ '--fill': fillColor, '--fill-text': fillTextColor, ...style } as CSSProperties}
      {...props}
    >
      <span
        aria-hidden
        className="absolute left-1/2 top-full aspect-square w-[160%] -translate-x-1/2 rounded-full bg-[var(--fill)] transition-transform duration-500 ease-[cubic-bezier(.65,0,.35,1)] group-hover:-translate-y-[60%] group-focus-visible:-translate-y-[60%] motion-reduce:transition-none"
      />
      <span className="relative inline-flex items-center gap-2">
        {children}
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="size-4 transition-transform duration-500 group-hover:translate-x-1 group-focus-visible:translate-x-1 motion-reduce:transition-none"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </span>
    </button>
  )
}
