import { useEffect, useRef, useState } from 'react'

interface BlurInTextProps {
  text: string
  /** Delay between words, in seconds */
  stagger?: number
  className?: string
}

export default function BlurInText({ text, stagger = 0.08, className = '' }: BlurInTextProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const [visible, setVisible] = useState(false)

  // Start the animation the first time the text scrolls into view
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
    <span ref={ref} className={`inline-block ${className}`}>
      {/* Hidden only when motion is welcome, so nobody is left with blank text */}
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          .blur-in-text-word { opacity: 0 }
          @keyframes blur-in-text {
            from { opacity: 0; filter: blur(12px); transform: translateY(10px) }
            to { opacity: 1; filter: blur(0); transform: translateY(0) }
          }
        }
      `}</style>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.split(' ').map((word, i) => (
          <span key={i}>
            <span
              className="blur-in-text-word inline-block"
              style={{ animation: visible ? `blur-in-text 0.8s ease-out ${i * stagger}s forwards` : undefined }}
            >
              {word}
            </span>{' '}
          </span>
        ))}
      </span>
    </span>
  )
}
