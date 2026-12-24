import { useEffect, useRef, useState } from 'react'

interface CopyButtonProps {
  value: string
  /** Shown before the value, never copied */
  prefix?: string
  className?: string
}

export default function CopyButton({ value, prefix = '$', className = '' }: CopyButtonProps) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setState('copied')
    } catch {
      // The browser can refuse, for example inside an iframe or without HTTPS
      setState('failed')
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState('idle'), 1800)
  }

  const icons = {
    idle: 'M9 9h12v12H9zM5 15H3V3h12v2',
    copied: 'M5 12l5 5L20 7',
    failed: 'M6 6l12 12M18 6 6 18',
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy ${value}`}
      className={`group inline-flex max-w-full cursor-pointer items-center gap-4 rounded-xl border border-white/10 bg-[#211a15] py-2 pl-4 pr-2 font-mono text-sm text-[#f3ece1] transition-colors hover:border-white/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff7a2e] ${className}`}
    >
      <span className="min-w-0 truncate">
        {prefix && <span className="select-none text-[#a3978b]">{prefix} </span>}
        {value}
      </span>
      <span className="relative grid size-9 shrink-0 place-items-center rounded-lg bg-white/5 transition-colors group-hover:bg-white/10">
        {(['idle', 'copied', 'failed'] as const).map((name) => (
          <svg
            key={name}
            aria-hidden
            viewBox="0 0 24 24"
            fill="none"
            stroke={{ idle: 'currentColor', copied: '#6fd08c', failed: '#ff8a7a' }[name]}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`absolute size-4 transition-all duration-300 motion-reduce:transition-none ${
              state === name ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
            }`}
          >
            <path d={icons[name]} />
          </svg>
        ))}
      </span>
      <span role="status" className="sr-only">
        {state === 'copied' ? 'Copied' : state === 'failed' ? 'Could not copy' : ''}
      </span>
    </button>
  )
}
