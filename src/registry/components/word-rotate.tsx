import { useEffect, useLayoutEffect, useRef, useState } from 'react'

interface WordRotateProps {
  words: string[]
  /** Time each word is shown, in ms */
  interval?: number
  className?: string
}

export default function WordRotate({ words, interval = 2200, className = '' }: WordRotateProps) {
  const [turn, setTurn] = useState(0)
  const [width, setWidth] = useState<number>()
  const current = useRef<HTMLSpanElement>(null)
  const word = (n: number) => words[n % words.length]

  useEffect(() => {
    if (words.length < 2) return
    const id = setInterval(() => setTurn((n) => n + 1), interval)
    return () => clearInterval(id)
  }, [words.length, interval])

  // The slot glides to the width of the new word, so the text around it never jumps
  useLayoutEffect(() => {
    const el = current.current
    if (!el) return
    const measure = () => setWidth(el.getBoundingClientRect().width)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [turn])

  return (
    <span
      className={`relative inline-block overflow-hidden whitespace-nowrap pb-[0.15em] align-bottom transition-[width] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none ${className}`}
      style={{ width }}
    >
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          @keyframes word-rotate-in { from { transform: translateY(90%); opacity: 0 } }
          @keyframes word-rotate-out { from { transform: none; opacity: 1 } to { transform: translateY(-90%); opacity: 0 } }
        }
      `}</style>
      <span className="sr-only">{words.join(', ')}</span>
      <span
        key={turn}
        ref={current}
        aria-hidden
        className="inline-block"
        style={{ animation: turn ? 'word-rotate-in 0.5s cubic-bezier(.2, .8, .2, 1)' : undefined }}
      >
        {word(turn)}
      </span>
      {turn > 0 && (
        <span
          key={`out-${turn}`}
          aria-hidden
          className="absolute left-0 top-0 opacity-0"
          style={{ animation: 'word-rotate-out 0.4s ease-in' }}
        >
          {word(turn - 1)}
        </span>
      )}
    </span>
  )
}
