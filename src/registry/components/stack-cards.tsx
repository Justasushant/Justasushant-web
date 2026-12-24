import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent, ReactNode } from 'react'

interface StackCardsProps {
  /** Each item is the content of one card */
  cards: ReactNode[]
  /** How far (px) you need to drag before a card flies off */
  threshold?: number
  /** Read out by screen readers */
  label?: string
  className?: string
}

const THROW_MS = 350

export default function StackCards({
  cards,
  threshold = 100,
  label = 'Card deck. Use the arrow keys to go through it',
  className = 'h-80 w-64',
}: StackCardsProps) {
  // How many cards have gone to the back so far
  const [gone, setGone] = useState(0)
  const [drag, setDrag] = useState({ x: 0, active: false })
  const [leaving, setLeaving] = useState(0)
  const start = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  // Throw the top card off to one side, then tuck it in at the back of the deck
  const toss = (dir: number) => {
    if (leaving || cards.length < 2) return
    setLeaving(dir)
    timer.current = setTimeout(() => {
      setGone((n) => n + 1)
      setLeaving(0)
    }, THROW_MS)
  }

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (leaving || !e.isPrimary) return
    start.current = e.clientX
    e.currentTarget.setPointerCapture(e.pointerId)
    setDrag({ x: 0, active: true })
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.active) setDrag({ x: e.clientX - start.current, active: true })
  }
  const onPointerEnd = () => {
    if (!drag.active) return
    if (Math.abs(drag.x) > threshold) toss(Math.sign(drag.x))
    setDrag({ x: 0, active: false })
  }
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    toss(e.key === 'ArrowRight' ? 1 : -1)
  }

  return (
    <div
      role="group"
      aria-label={label}
      tabIndex={0}
      onKeyDown={onKeyDown}
      className={`relative select-none rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-current ${className}`}
    >
      {cards.map((card, i) => {
        const depth = (((i - gone) % cards.length) + cards.length) % cards.length
        const top = depth === 0
        const x = top ? (leaving ? leaving * 460 : drag.x) : 0
        const turn = top ? (leaving ? leaving * 24 : drag.x * 0.06) : depth * (depth % 2 ? 3 : -2)
        // The cards below move up as soon as the top one leaves
        const step = Math.max(0, depth - (leaving ? 1 : 0))
        return (
          <div
            key={i}
            aria-hidden={!top}
            onPointerDown={top ? onPointerDown : undefined}
            onPointerMove={top ? onPointerMove : undefined}
            onPointerUp={top ? onPointerEnd : undefined}
            onPointerCancel={top ? onPointerEnd : undefined}
            className={`absolute inset-0 overflow-hidden rounded-2xl shadow-[0_14px_30px_-14px_rgba(0,0,0,0.5)] motion-reduce:!transition-none ${
              top ? 'cursor-grab touch-pan-y active:cursor-grabbing' : ''
            }`}
            style={{
              zIndex: cards.length - depth,
              transform: `translate(${x}px, ${step * 12}px) rotate(${turn}deg) scale(${1 - step * 0.05})`,
              opacity: (top && leaving) || depth > 3 ? 0 : 1,
              transition: drag.active && top ? 'none' : `transform ${THROW_MS}ms ease, opacity ${THROW_MS}ms ease`,
            }}
          >
            {card}
          </div>
        )
      })}
    </div>
  )
}
