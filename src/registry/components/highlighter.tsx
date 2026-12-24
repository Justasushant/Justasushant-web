// npm install rough-notation
import { annotate } from 'rough-notation'
import { useEffect, useRef } from 'react'

interface HighlighterProps {
  text?: string
  color?: string
  type?: 'highlight' | 'circle' | 'underline' | 'box'
  className?: string
}

export default function Highlighter({
  text = 'Small details',
  color = '#ff8a4c',
  type = 'highlight',
  className = '',
}: HighlighterProps) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let removed = false
    let clear = () => {}
    const draw = () => {
      if (removed) return
      const mark = annotate(el, {
        type,
        color,
        multiline: true,
        padding: type === 'circle' ? 10 : 5,
        strokeWidth: 3,
        animate: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      })
      mark.show()
      clear = () => mark.remove()
    }
    // The stroke is measured once, so wait until the web font is in place
    document.fonts.ready.then(draw)
    return () => {
      removed = true
      clear()
    }
  }, [type, text, color])

  return (
    <span className={`relative isolate inline-block ${className}`}>
      <span ref={ref}>{text}</span>
    </span>
  )
}
