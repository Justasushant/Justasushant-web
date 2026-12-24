import type { ButtonHTMLAttributes, CSSProperties } from 'react'

interface BrutalButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  color?: string
  shadowColor?: string
}

export default function BrutalButton({
  children,
  color = '#ffde59',
  shadowColor = '#1a0e08',
  className = '',
  style,
  ...props
}: BrutalButtonProps) {
  return (
    <button
      type="button"
      className={`cursor-pointer rounded-lg border-2 border-[#1a0e08] bg-[var(--brutal-bg)] px-7 py-3.5 font-black uppercase tracking-wide text-[#1a0e08] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current shadow-[4px_4px_0_0_var(--brutal-shadow)] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[7px_7px_0_0_var(--brutal-shadow)] active:translate-x-1 active:translate-y-1 active:shadow-none ${className}`}
      style={{ '--brutal-bg': color, '--brutal-shadow': shadowColor, ...style } as CSSProperties}
      {...props}
    >
      {children}
    </button>
  )
}
