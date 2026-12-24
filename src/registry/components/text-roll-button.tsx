import type { ButtonHTMLAttributes } from 'react'

interface TextRollButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  text: string
  /** Delay between letters in ms */
  stagger?: number
}

export default function TextRollButton({
  text,
  stagger = 25,
  className = '',
  ...props
}: TextRollButtonProps) {
  const roll =
    'transition-transform duration-500 group-hover:-translate-y-full group-focus-visible:-translate-y-full motion-reduce:transition-none motion-reduce:transform-none'

  return (
    <button
      type="button"
      aria-label={text}
      className={`group cursor-pointer rounded-full bg-[#f3ece1] px-7 py-3.5 font-semibold text-[#1a0e08] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current ${className}`}
      {...props}
    >
      <span aria-hidden className="flex overflow-hidden">
        {Array.from(text).map((letter, i) => {
          const char = letter === ' ' ? '\u00a0' : letter
          const style = {
            transitionDelay: `${i * stagger}ms`,
            transitionTimingFunction: 'cubic-bezier(.65, 0, .35, 1)',
          }
          return (
            <span key={i} className="relative inline-block">
              <span className={`inline-block ${roll}`} style={style}>
                {char}
              </span>
              <span className={`absolute left-0 top-full inline-block ${roll}`} style={style}>
                {char}
              </span>
            </span>
          )
        })}
      </span>
    </button>
  )
}
