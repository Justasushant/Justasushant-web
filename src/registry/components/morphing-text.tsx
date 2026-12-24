import { useEffect, useId, useRef } from 'react'

interface MorphingTextProps {
  /** Words to morph between, separated by commas */
  words?: string
  /** Seconds per word */
  seconds?: number
  color?: string
  className?: string
}

// Two words blur into each other, then an SVG filter sharpens the blur back
// into solid edges, so the letters seem to melt from one word to the next
export default function MorphingText({
  words = 'Rain,River,Ocean',
  seconds = 2,
  color = '#1f5f8b',
  className = 'text-6xl font-bold tracking-tight',
}: MorphingTextProps) {
  const id = useId().replace(/[^a-z0-9]/gi, '')
  const ref = useRef<HTMLDivElement>(null)
  const list = words
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  useEffect(() => {
    const el = ref.current
    if (!el || !list.length) return
    const labels = el.querySelectorAll('span')
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let start = 0

    const draw = (now: number) => {
      const t = (now - start) / (1000 * Math.max(seconds, 0.5))
      const i = Math.max(0, Math.floor(t))
      // Hold each word for a moment, then morph
      const k = media.matches || list.length < 2 ? 0 : Math.max(0, (t - i - 0.6) / 0.4)
      labels.forEach((label, j) => {
        const amount = j ? k : 1 - k
        const word = list[(i + j) % list.length]
        if (label.textContent !== word) label.textContent = word
        label.style.opacity = String(Math.sqrt(amount))
        label.style.filter = `blur(${Math.min(30, (6 * (1 - amount)) / Math.max(0.01, amount))}px)`
      })
      frame = requestAnimationFrame(draw)
    }
    start = performance.now()
    draw(start)
    return () => cancelAnimationFrame(frame)
  }, [words, seconds])

  return (
    <div
      ref={ref}
      role="img"
      aria-label={list.join(', ')}
      className={`grid whitespace-nowrap text-center ${className}`}
      style={{ color, filter: `url(#${id})` }}
    >
      <svg aria-hidden className="absolute" width="0" height="0">
        <filter id={id} x="-20%" y="-30%" width="140%" height="160%">
          <feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 20 -8" />
        </filter>
      </svg>
      <span className="col-start-1 row-start-1" />
      <span className="col-start-1 row-start-1" />
    </div>
  )
}
