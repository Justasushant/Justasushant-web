import { useEffect, useRef, useState } from 'react'
import type { ButtonHTMLAttributes, CSSProperties, MouseEvent } from 'react'

interface Piece {
  id: number
  x: number
  y: number
  rotate: number
  color: string
  round: boolean
}

interface ConfettiButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  count?: number
  colors?: string[]
}

export default function ConfettiButton({
  children,
  count = 28,
  colors = ['#ff6a2b', '#f4b942', '#f3ece1', '#5fb3a1', '#d9485f'],
  className = '',
  onClick,
  ...props
}: ConfettiButtonProps) {
  const [pieces, setPieces] = useState<Piece[]>([])
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>())
  useEffect(() => {
    const running = timers.current
    return () => running.forEach(clearTimeout)
  }, [])

  const burst = (e: MouseEvent<HTMLButtonElement>) => {
    onClick?.(e)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const batch = Array.from({ length: count }, (_, i) => {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4
      const distance = 60 + Math.random() * 80
      return {
        id: Math.random(),
        x: Math.cos(angle) * distance * 1.2,
        y: Math.sin(angle) * distance,
        rotate: Math.random() * 720 - 360,
        color: colors[i % colors.length],
        round: i % 4 === 0,
      }
    })
    setPieces((prev) => [...prev, ...batch])
    const timer = setTimeout(() => {
      timers.current.delete(timer)
      setPieces((prev) => prev.filter((p) => !batch.includes(p)))
    }, 1300)
    timers.current.add(timer)
  }

  return (
    <button
      type="button"
      onClick={burst}
      className={`relative cursor-pointer rounded-full bg-[#ff6a2b] px-7 py-3.5 font-semibold text-[#1a0e08] transition-transform focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current active:scale-95 ${className}`}
      {...props}
    >
      {/* Out fast, then gravity takes over */}
      <style>{`@keyframes confetti-button-fly {
        from { transform: translate(-50%, -50%) scale(0.4) }
        45% { transform: translate(calc(-50% + var(--x)), calc(-50% + var(--y) - 24px)) rotate(calc(var(--r) * 0.6)); opacity: 1; animation-timing-function: ease-in }
        to { transform: translate(calc(-50% + var(--x) * 1.15), calc(-50% + var(--y) + 46px)) rotate(var(--r)); opacity: 0 }
      }`}</style>
      {pieces.map((p) => (
        <span
          key={p.id}
          aria-hidden
          className={`pointer-events-none absolute left-1/2 top-1/2 ${p.round ? 'size-2 rounded-full' : 'h-2.5 w-1.5 rounded-[1px]'}`}
          style={
            {
              background: p.color,
              '--x': `${p.x}px`,
              '--y': `${p.y}px`,
              '--r': `${p.rotate}deg`,
              animation: 'confetti-button-fly 1.25s cubic-bezier(.15, .8, .3, 1) forwards',
            } as CSSProperties
          }
        />
      ))}
      <span className="relative">{children}</span>
    </button>
  )
}
