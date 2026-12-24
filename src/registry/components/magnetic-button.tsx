import { useRef } from 'react'
import type { ButtonHTMLAttributes, PointerEvent } from 'react'

interface MagneticButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** How strongly the button follows the cursor (0 – 1) */
  strength?: number
}

export default function MagneticButton({
  children,
  strength = 0.35,
  className = '',
  ...props
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null)

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el || e.pointerType === 'touch') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // Measure the field, not the button: the button moves, and measuring it
    // while it moves would make the pull chase itself
    const r = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - (r.left + r.width / 2)
    const y = e.clientY - (r.top + r.height / 2)
    el.style.transform = `translate(${x * strength}px, ${y * strength}px)`
  }

  const reset = () => {
    if (ref.current) ref.current.style.transform = ''
  }

  return (
    // The padded wrapper is the "magnetic field" around the button
    <div onPointerMove={onPointerMove} onPointerLeave={reset} className="inline-block p-8">
      <button
        ref={ref}
        type="button"
        className={`cursor-pointer rounded-full bg-[#ff6a2b] px-7 py-3.5 font-semibold text-[#1a0e08] transition-transform duration-300 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current ${className}`}
        {...props}
      >
        {children}
      </button>
    </div>
  )
}
