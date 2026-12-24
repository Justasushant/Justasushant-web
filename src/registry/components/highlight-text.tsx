import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

interface HighlightTextProps {
  children: ReactNode
  color?: string
  /** Delay before the marker sweeps in, in ms */
  delay?: number
  className?: string
}

export default function HighlightText({
  children,
  color = '#f9c74f',
  delay = 200,
  className = '',
}: HighlightTextProps) {
  const ref = useRef<HTMLElement>(null)
  const [visible, setVisible] = useState(false)

  // Sweep the marker in the first time the text scrolls into view
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true)
        observer.disconnect()
      }
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <mark
      ref={ref}
      className={`-mx-[0.12em] bg-transparent px-[0.12em] text-inherit [box-decoration-break:clone] [-webkit-box-decoration-break:clone] motion-reduce:!transition-none ${className}`}
      style={{
        // Slanted ends and a slight slope, so it looks drawn by hand
        backgroundImage: `linear-gradient(100deg, transparent 0.4%, ${color} 1.6%, ${color} 97.5%, transparent 99%)`,
        backgroundRepeat: 'no-repeat',
        backgroundPosition: '0 78%',
        backgroundSize: visible ? '100% 62%' : '0% 62%',
        transition: `background-size 0.9s cubic-bezier(.65, 0, .35, 1) ${delay}ms`,
      }}
    >
      {children}
    </mark>
  )
}
