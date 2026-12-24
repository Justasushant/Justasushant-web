import { useEffect, useRef, useState } from 'react'

interface HoldButtonProps {
  label?: string
  doneLabel?: string
  /** How long to hold, in ms */
  duration?: number
  color?: string
  onComplete?: () => void
  className?: string
}

// Works with a pointer, a finger, or by holding Space or Enter
export default function HoldButton({
  label = 'Hold to delete',
  doneLabel = 'Deleted',
  duration = 1500,
  color = '#dc2f45',
  onComplete,
  className = '',
}: HoldButtonProps) {
  const [state, setState] = useState<'idle' | 'holding' | 'done'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const press = () => {
    if (state !== 'idle') return
    setState('holding')
    timer.current = setTimeout(() => {
      setState('done')
      onComplete?.()
      timer.current = setTimeout(() => setState('idle'), 1600)
    }, duration)
  }

  // Letting go early drains the fill back out
  const release = () => {
    if (state !== 'holding') return
    clearTimeout(timer.current)
    setState('idle')
  }

  return (
    <button
      type="button"
      onPointerDown={(e) => e.button === 0 && press()}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      onBlur={release}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && !e.repeat && press()}
      onKeyUp={release}
      className={`relative cursor-pointer touch-manipulation select-none overflow-hidden rounded-full border px-7 py-3.5 font-semibold text-white transition-transform focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current active:scale-[0.97] ${className}`}
      style={{ borderColor: color, background: `color-mix(in srgb, ${color} 18%, transparent)` }}
    >
      <span
        aria-hidden
        className="absolute inset-0 origin-left"
        style={{
          background: color,
          transform: state === 'idle' ? 'scaleX(0)' : 'scaleX(1)',
          transition: state === 'holding' ? `transform ${duration}ms linear` : 'transform 0.4s ease',
        }}
      />
      <span aria-live="polite" className="relative">
        {state === 'done' ? doneLabel : label}
      </span>
    </button>
  )
}
