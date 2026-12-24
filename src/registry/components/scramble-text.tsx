import { useCallback, useEffect, useRef, useState } from 'react'

interface ScrambleTextProps {
  text: string
  /** Total time to decode, in ms */
  duration?: number
  /** Scramble again when hovered */
  scrambleOnHover?: boolean
  className?: string
}

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!<>-_/[]{}=+*^?#'
const STEP_MS = 40

export default function ScrambleText({
  text,
  duration = 900,
  scrambleOnHover = true,
  className = '',
}: ScrambleTextProps) {
  const [display, setDisplay] = useState(text)
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined)

  const scramble = useCallback(() => {
    clearInterval(timer.current)
    setDisplay(text)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const letters = Array.from(text)
    const start = performance.now()
    timer.current = setInterval(() => {
      const progress = Math.min((performance.now() - start) / duration, 1)
      const revealed = Math.floor(progress * letters.length)
      setDisplay(
        letters
          .map((char, i) =>
            i < revealed || char === ' ' ? char : CHARS[Math.floor(Math.random() * CHARS.length)],
          )
          .join(''),
      )
      if (progress === 1) clearInterval(timer.current)
    }, STEP_MS)
  }, [text, duration])

  useEffect(() => {
    scramble()
    return () => clearInterval(timer.current)
  }, [scramble])

  return (
    <span onPointerEnter={scrambleOnHover ? scramble : undefined} className={`inline-block ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>{display}</span>
    </span>
  )
}
