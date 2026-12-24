import { useState } from 'react'
import type { KeyboardEvent, MouseEvent, ReactNode } from 'react'

interface FlipCardProps {
  front: ReactNode
  back: ReactNode
  /** Flip sideways or head over heels */
  direction?: 'horizontal' | 'vertical'
  /** Flip length in ms */
  duration?: number
  /** Also flip when a mouse hovers over the card */
  flipOnHover?: boolean
  /** Read out by screen readers */
  label?: string
  className?: string
}

export default function FlipCard({
  front,
  back,
  direction = 'horizontal',
  duration = 700,
  flipOnHover = true,
  label = 'Flip the card',
  className = 'h-72 w-56',
}: FlipCardProps) {
  const [flipped, setFlipped] = useState(false)
  const turn = direction === 'vertical' ? 'rotateX(180deg)' : 'rotateY(180deg)'

  // Links and buttons on the back keep working without turning the card over
  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('a, button, input')) return
    setFlipped((f) => !f)
  }
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget || (e.key !== 'Enter' && e.key !== ' ')) return
    e.preventDefault()
    setFlipped((f) => !f)
  }

  const face = 'absolute inset-0 overflow-hidden rounded-xl [backface-visibility:hidden]'
  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      aria-label={label}
      onClick={onClick}
      onKeyDown={onKeyDown}
      onPointerEnter={(e) => flipOnHover && e.pointerType === 'mouse' && setFlipped(true)}
      onPointerLeave={(e) => flipOnHover && e.pointerType === 'mouse' && setFlipped(false)}
      className={`relative cursor-pointer rounded-xl [perspective:1200px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current ${className}`}
    >
      <div
        className="relative size-full transition-transform ease-[cubic-bezier(.4,.2,.2,1)] [transform-style:preserve-3d] motion-reduce:!transition-none"
        style={{ transform: flipped ? turn : undefined, transitionDuration: `${duration}ms` }}
      >
        <div className={face} inert={flipped}>
          {front}
        </div>
        <div className={face} style={{ transform: turn }} inert={!flipped}>
          {back}
        </div>
      </div>
    </div>
  )
}
