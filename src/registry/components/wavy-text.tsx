import type { CSSProperties } from 'react'

interface WavyTextProps {
  text: string
  /** Wave height in em */
  height?: number
  /** Seconds per wave */
  speed?: number
  className?: string
}

export default function WavyText({ text, height = 0.25, speed = 1.6, className = '' }: WavyTextProps) {
  return (
    <span className={`inline-block ${className}`}>
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          @keyframes wavy-text-bounce {
            0%, 60%, 100% { transform: translateY(0) }
            30% { transform: translateY(calc(var(--wave) * -1)) }
          }
        }
      `}</style>
      <span className="sr-only">{text}</span>
      {/* Words stay whole, so long text can still wrap between them */}
      <span aria-hidden>
        {text.split(' ').map((word, w, words) => {
          const before = words.slice(0, w).join(' ').length + (w ? 1 : 0)
          return (
            <span key={w}>
              <span className="inline-block whitespace-nowrap">
                {Array.from(word).map((char, i) => (
                  <span
                    key={i}
                    className="inline-block"
                    style={
                      {
                        '--wave': `${height}em`,
                        animation: `wavy-text-bounce ${speed}s ease-in-out ${(before + i) * 0.06}s infinite`,
                      } as CSSProperties
                    }
                  >
                    {char}
                  </span>
                ))}
              </span>{' '}
            </span>
          )
        })}
      </span>
    </span>
  )
}
