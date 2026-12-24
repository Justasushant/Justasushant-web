import { useEffect, useRef, useState } from 'react'

interface MarqueeFooterProps {
  /** Phrases that scroll across the top in big type */
  words?: string[]
  email?: string
  /** Small line above the email */
  prompt?: string
  socials?: { label: string; href: string }[]
  /** Seconds for one loop of the marquee */
  speed?: number
  /** Background colour */
  accent?: string
  /** Text colour */
  ink?: string
  className?: string
}

const defaultWords = ['Got a project?', 'Got a question?', 'Got a better idea?']
const defaultSocials = [
  { label: 'GitHub', href: 'https://github.com' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com' },
  { label: 'Instagram', href: 'https://www.instagram.com' },
]

// A loud footer: a huge scrolling line, an email you can copy with one click,
// and links to your other places
export default function MarqueeFooter({
  words = defaultWords,
  email = 'hello@example.com',
  prompt = 'Write to me. I read everything.',
  socials = defaultSocials,
  speed = 24,
  accent = '#e8500e',
  ink = '#1a0e08',
  className = '',
}: MarqueeFooterProps) {
  const [copy, setCopy] = useState<'idle' | 'done' | 'failed'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copyEmail = async () => {
    let result: typeof copy = 'done'
    try {
      await navigator.clipboard.writeText(email)
    } catch {
      // Browsers block the clipboard on insecure pages
      result = 'failed'
    }
    setCopy(result)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopy('idle'), 2000)
  }

  // Two copies, each at least as wide as the page, make the loop seamless
  const row = (second: boolean) => (
    <div
      aria-hidden={second}
      className="flex min-w-full shrink-0 items-center justify-around group-hover:[animation-play-state:paused]"
      style={{ animation: `marquee-footer-run ${speed}s linear infinite` }}
    >
      {words.map((word) => (
        <span
          key={word}
          className="whitespace-nowrap pr-[0.7em] text-5xl font-bold tracking-tight sm:text-7xl"
        >
          {word}
        </span>
      ))}
    </div>
  )

  const focus =
    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current'
  return (
    <footer className={`w-full overflow-hidden ${className}`} style={{ background: accent, color: ink }}>
      <style>{`@media (prefers-reduced-motion: no-preference) { @keyframes marquee-footer-run { to { transform: translateX(-100%) } } }`}</style>
      <div className="group flex border-b-2 border-current pb-5 pt-4">
        {row(false)}
        {row(true)}
      </div>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-8 px-6 py-9 sm:px-10">
        <div className="min-w-0">
          <p aria-live="polite">
            {copy === 'done'
              ? 'Copied. Talk soon.'
              : copy === 'failed'
                ? 'Copying is blocked here. Select it instead.'
                : prompt}
          </p>
          <button
            type="button"
            onClick={copyEmail}
            aria-label={`Copy ${email}`}
            className={`group/mail relative mt-1 max-w-full cursor-pointer select-text break-all text-left text-2xl font-semibold tracking-tight sm:text-4xl ${focus}`}
          >
            {email}
            <span className="absolute -bottom-1 left-0 h-[3px] w-full origin-left scale-x-0 bg-current transition-transform duration-300 group-hover/mail:scale-x-100 motion-reduce:transition-none" />
          </button>
        </div>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 font-semibold">
          {socials.map((social) => (
            <li key={social.label}>
              <a
                href={social.href}
                target="_blank"
                rel="noreferrer"
                className={`underline decoration-2 underline-offset-4 hover:no-underline ${focus}`}
              >
                {social.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}
