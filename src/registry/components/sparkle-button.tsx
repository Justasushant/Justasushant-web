import { useEffect, useState } from 'react'
import type { ButtonHTMLAttributes } from 'react'

interface Spark {
  id: number
  x: number
  y: number
  size: number
  turn: number
  color: string
}

interface SparkleButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  colors?: string[]
  /** Fill colour of the button */
  background?: string
}

export default function SparkleButton({
  children,
  colors = ['#ffffff', '#e8500e', '#1a0e08'],
  background = '#1a0e08',
  className = '',
  style,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: SparkleButtonProps) {
  const [active, setActive] = useState(false)
  const [sparks, setSparks] = useState<Spark[]>([])
  // Compare colours by value so a new array with the same colours does not restart the timer
  const colorKey = colors.join('|')

  // While hovered or focused, keep throwing sparks around the edge of the button
  useEffect(() => {
    if (!active || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const palette = colorKey.split('|')
    const id = setInterval(() => {
      const side = Math.floor(Math.random() * 4)
      const along = Math.random() * 100
      const spark = {
        id: Math.random(),
        x: side === 0 ? -5 : side === 1 ? 105 : along,
        y: side === 2 ? -16 : side === 3 ? 116 : along,
        size: 12 + Math.random() * 12,
        turn: Math.random() * 60,
        color: palette[Math.floor(Math.random() * palette.length)],
      }
      setSparks((prev) => [...prev.slice(-10), spark])
    }, 130)
    return () => clearInterval(id)
  }, [active, colorKey])

  return (
    <button
      type="button"
      onPointerEnter={(e) => {
        setActive(true)
        onPointerEnter?.(e)
      }}
      onPointerLeave={(e) => {
        setActive(false)
        onPointerLeave?.(e)
      }}
      onFocus={(e) => {
        if (e.currentTarget.matches(':focus-visible')) setActive(true)
        onFocus?.(e)
      }}
      onBlur={(e) => {
        setActive(false)
        onBlur?.(e)
      }}
      style={{ background, ...style }}
      className={`relative cursor-pointer rounded-full px-8 py-3.5 font-semibold text-white transition-transform hover:scale-[1.03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current active:scale-95 motion-reduce:transition-none ${className}`}
      {...props}
    >
      <style>{`@keyframes sparkle-button-flick { 0% { transform: rotate(var(--turn)) scale(0) } 40% { transform: rotate(var(--turn)) scale(1) } 100% { transform: rotate(calc(var(--turn) + 60deg)) scale(0) } }`}</style>
      {sparks.map((s) => (
        <svg
          key={s.id}
          aria-hidden
          viewBox="0 0 24 24"
          onAnimationEnd={() => setSparks((prev) => prev.filter((p) => p.id !== s.id))}
          className="pointer-events-none absolute"
          stroke={s.color}
          strokeWidth="3.5"
          strokeLinecap="round"
          style={{
            ['--turn' as string]: `${s.turn}deg`,
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: s.size,
            height: s.size,
            marginLeft: -s.size / 2,
            marginTop: -s.size / 2,
            animation: 'sparkle-button-flick 0.75s ease-out forwards',
          }}
        >
          <path d="M12 2v5M12 17v5M3.3 7l4.4 2.5M16.3 14.5l4.4 2.5M20.7 7l-4.4 2.5M7.7 14.5 3.3 17" />
        </svg>
      ))}
      <span className="relative">{children}</span>
    </button>
  )
}
