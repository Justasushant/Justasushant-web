import { useEffect, useRef, useState } from 'react'

interface FooterLinkGroup {
  title: string
  links: { label: string; href: string }[]
}

interface RevealFooterProps {
  /** The giant name that rises at the bottom */
  brand?: string
  groups?: FooterLinkGroup[]
  /** IANA time zone for the live clock, e.g. "Asia/Kolkata" */
  timeZone?: string
  /** Shown next to the clock */
  location?: string
  accent?: string
  className?: string
}

const defaultGroups: FooterLinkGroup[] = [
  {
    title: 'Pages',
    links: [
      { label: 'Home', href: '/' },
      { label: 'Lab', href: '/lab' },
      { label: 'Projects', href: '/projects' },
    ],
  },
  {
    title: 'Socials',
    links: [
      { label: 'GitHub', href: 'https://github.com' },
      { label: 'LinkedIn', href: 'https://linkedin.com' },
      { label: 'X', href: 'https://x.com' },
    ],
  },
]

const motionOk = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches

// A footer whose huge brand name rises letter by letter when it scrolls into
// view, with a live local clock and a back-to-top button
export default function RevealFooter({
  brand = 'SUSHANT',
  groups = defaultGroups,
  timeZone = 'Asia/Kolkata',
  location = 'India',
  accent = '#ff6a2b',
  className = '',
}: RevealFooterProps) {
  const ref = useRef<HTMLElement>(null)
  const [shown, setShown] = useState(false)
  const [time, setTime] = useState('')

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => setShown(entry.isIntersecting), { threshold: 0.3 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const format = () => {
      try {
        setTime(new Date().toLocaleTimeString('en-GB', { timeZone, hour: '2-digit', minute: '2-digit' }))
      } catch {
        // Not a known time zone, for example while someone is still typing it
        setTime('')
      }
    }
    format()
    const id = setInterval(format, 1000)
    return () => clearInterval(id)
  }, [timeZone])

  // The giant name is sized to the footer's own width, so it fits on one line
  return (
    <footer
      ref={ref}
      className={`@container relative w-full overflow-hidden bg-[#1d1713] text-[#f3ece1] ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-8 px-6 pt-10 sm:px-10">
        <div className="flex gap-12 sm:gap-16">
          {groups.map((group) => (
            <div key={group.title}>
              <p className="text-sm text-[#b5a89b]">{group.title}</p>
              <ul className="mt-2 space-y-1.5 font-medium">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="group relative inline-block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
                    >
                      {link.label}
                      <span
                        className="absolute -bottom-0.5 left-0 h-px w-full origin-right scale-x-0 transition-transform duration-300 motion-reduce:transition-none group-hover:origin-left group-hover:scale-x-100"
                        style={{ background: accent }}
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="flex flex-col items-end gap-3 text-right">
          {time && (
            <p>
              <span className="text-3xl font-semibold tabular-nums tracking-tight">{time}</span>
              <span className="ml-2 text-[#b5a89b]">in {location}</span>
            </p>
          )}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: motionOk() ? 'smooth' : 'auto' })}
            className="group inline-flex cursor-pointer items-center gap-2 font-medium underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
          >
            Back to top
            <svg
              viewBox="0 0 24 24"
              aria-hidden
              className="size-4 transition-transform group-hover:-translate-y-0.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 19V5M6 11l6-6 6 6" />
            </svg>
          </button>
        </div>
      </div>
      <p className="sr-only">{brand}</p>
      <p
        aria-hidden
        className="mt-6 flex select-none justify-center overflow-hidden font-black leading-[0.78] tracking-tighter"
        style={{ color: accent, fontSize: `${Math.round((100 / Math.max(brand.length, 4)) * 1.55)}cqw` }}
      >
        {Array.from(brand).map((letter, i) => (
          <span
            key={i}
            className="inline-block motion-reduce:!transform-none motion-reduce:!transition-none"
            style={{
              transform: shown ? 'translateY(0)' : 'translateY(100%)',
              transition: `transform 0.9s cubic-bezier(.2,.9,.2,1) ${i * 0.06}s`,
            }}
          >
            {letter === ' ' ? ' ' : letter}
          </span>
        ))}
      </p>
    </footer>
  )
}
