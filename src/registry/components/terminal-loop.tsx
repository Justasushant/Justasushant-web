import { useEffect, useState } from 'react'

interface TerminalLine {
  /** What gets typed after the prompt */
  command: string
  /** What the terminal answers (optional) */
  output?: string
  tone?: 'default' | 'success' | 'error' | 'muted'
}

interface TerminalLoopProps {
  lines: TerminalLine[]
  /** Text in the window's title bar */
  title?: string
  /** Symbol before each command */
  prompt?: string
  /** Milliseconds per typed character */
  typingSpeed?: number
  /** Milliseconds to wait before the loop starts over */
  pause?: number
  accent?: string
  className?: string
}

const toneColor = {
  default: '#d9cfc3',
  success: '#9cc48a',
  error: '#ff8f7a',
  muted: '#a5988b',
}

export default function TerminalLoop({
  lines,
  title = '~/projects',
  prompt = '$',
  typingSpeed = 55,
  pause = 3500,
  accent = '#ff9a5c',
  className = '',
}: TerminalLoopProps) {
  // Where the animation is: which line, how many characters typed, output shown yet
  const [step, setStep] = useState({ line: 0, chars: 0, output: false })

  useEffect(() => {
    // Without motion the finished session is simply there
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (step.line < lines.length) setStep({ line: lines.length, chars: 0, output: false })
      return
    }
    const current = lines[step.line]
    let delay: number
    let next: typeof step

    if (!current) {
      delay = pause
      next = { line: 0, chars: 0, output: false }
    } else if (step.chars < current.command.length) {
      // Slightly uneven typing feels more human
      delay = typingSpeed * (0.6 + Math.random() * 0.8)
      next = { ...step, chars: step.chars + 1 }
    } else if (!step.output && current.output) {
      delay = 350
      next = { ...step, output: true }
    } else {
      delay = 550
      next = { line: step.line + 1, chars: 0, output: false }
    }

    const timeout = setTimeout(() => setStep(next), delay)
    return () => clearTimeout(timeout)
  }, [step, lines, typingSpeed, pause])

  // Takes no room of its own, so the text around it stays put
  const cursor = (
    <span
      className="-mr-2 inline-block h-[1.1em] w-2 translate-y-[0.2em] animate-pulse motion-reduce:animate-none"
      style={{ background: accent }}
    />
  )

  return (
    <div
      className={`w-full max-w-xl overflow-hidden rounded-xl bg-[#1d1713] text-left font-mono text-[13px] leading-relaxed text-[#f3ece1] ${className}`}
    >
      <p className="truncate bg-[#2f2620] px-5 py-2.5 text-xs text-[#c4b8ab]">{title}</p>
      {/* Screen readers get the whole session at once instead of letter by letter */}
      <div className="sr-only">
        {lines.map((line, i) => (
          <p key={i}>
            {line.command}. {line.output}
          </p>
        ))}
      </div>
      <div aria-hidden className="space-y-1.5 p-5">
        {/* Every line takes up its space from the start, so the window never grows */}
        {lines.map((line, i) => {
          const isCurrent = i === step.line
          const typed = isCurrent ? step.chars : line.command.length
          const showOutput = i < step.line || (isCurrent && step.output)
          return (
            <div key={i} className={i > step.line ? 'invisible' : ''}>
              <p className="relative break-words font-semibold">
                <span className="mr-2" style={{ color: accent }}>
                  {prompt}
                </span>
                {line.command.slice(0, typed)}
                {isCurrent && !step.output && cursor}
                <span className="invisible">{line.command.slice(typed)}</span>
              </p>
              {line.output && (
                <p
                  className={showOutput ? '' : 'invisible'}
                  style={{ color: toneColor[line.tone ?? 'default'] }}
                >
                  {line.output}
                </p>
              )}
            </div>
          )
        })}
        <p className={step.line >= lines.length ? '' : 'invisible'} style={{ color: accent }}>
          {prompt} {cursor}
        </p>
      </div>
    </div>
  )
}
