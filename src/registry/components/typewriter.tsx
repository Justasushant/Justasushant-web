import { useEffect, useState } from 'react'

interface TypewriterProps {
  words: string[]
  typeSpeed?: number
  deleteSpeed?: number
  /** How long a full word stays on screen, in ms */
  pause?: number
  className?: string
}

export default function Typewriter({
  words,
  typeSpeed = 70,
  deleteSpeed = 40,
  pause = 1400,
  className = '',
}: TypewriterProps) {
  const [index, setIndex] = useState(0)
  const [length, setLength] = useState(0)
  const [deleting, setDeleting] = useState(false)
  const word = words[index % words.length] ?? ''

  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let delay = deleting ? deleteSpeed : typeSpeed
    let next = () => setLength((n) => n + (deleting ? -1 : 1))

    if (still) {
      // Without typing, whole words simply take turns
      if (length < word.length) return setLength(word.length)
      delay = pause + 1000
      next = () => {
        setLength(words[(index + 1) % words.length].length)
        setIndex((i) => i + 1)
      }
    } else if (!deleting && length >= word.length) {
      delay = pause
      next = () => setDeleting(true)
    } else if (deleting && length === 0) {
      next = () => {
        setDeleting(false)
        setIndex((i) => i + 1)
      }
    }

    const timeout = setTimeout(next, delay)
    return () => clearTimeout(timeout)
  }, [length, deleting, index, word, words, typeSpeed, deleteSpeed, pause])

  return (
    <span className={className}>
      <style>{`@keyframes typewriter-blink { 50% { opacity: 0 } }`}</style>
      <span className="sr-only">{words.join(', ')}</span>
      <span aria-hidden>
        {word.slice(0, length)}
        <span
          className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[0.12em] bg-current motion-reduce:hidden"
          style={{ animation: 'typewriter-blink 1s steps(1) infinite' }}
        />
      </span>
    </span>
  )
}
