import { useEffect, useRef, useState } from 'react'

interface NumberTickerProps {
  value: number
  /** Animation length in ms */
  duration?: number
  decimals?: number
  prefix?: string
  suffix?: string
  /** Number format, for example "en-IN" for 1,28,400 */
  locale?: string
  className?: string
}

export default function NumberTicker({
  value,
  duration = 2000,
  decimals = 0,
  prefix = '',
  suffix = '',
  locale = 'en-US',
  className = '',
}: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const [current, setCurrent] = useState(0)
  // Where the last count got to, so a new value carries on from there
  const reached = useRef(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let frame = 0
    const show = (n: number) => {
      reached.current = n
      setCurrent(n)
    }

    // Count up once the number scrolls into view
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return show(value)
      const from = reached.current
      const start = performance.now()
      const tick = (now: number) => {
        const progress = Math.min(Math.max(0, now - start) / duration, 1)
        const eased = 1 - Math.pow(1 - progress, 4)
        show(from + (value - from) * eased)
        if (progress < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    })
    observer.observe(el)

    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [value, duration])

  const format = (n: number) =>
    prefix +
    n.toLocaleString(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) +
    suffix

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      <span className="sr-only">{format(value)}</span>
      <span aria-hidden>{format(current)}</span>
    </span>
  )
}
