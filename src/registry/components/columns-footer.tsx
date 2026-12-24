import { useId, useState } from 'react'
import type { FormEvent, PointerEvent } from 'react'

interface FooterColumn {
  title: string
  links: { label: string; href: string }[]
}

interface ColumnsFooterProps {
  brand?: string
  tagline?: string
  columns?: FooterColumn[]
  /** Called with the address. Return a promise and the form waits for it; throw to show the error */
  onSubscribe?: (email: string) => void | Promise<void>
  /** Shown at the bottom right */
  note?: string
  background?: string
  accent?: string
  className?: string
}

const defaultColumns: FooterColumn[] = [
  {
    title: 'Shop',
    links: [
      { label: 'Bread', href: '#bread' },
      { label: 'Buns and cakes', href: '#buns' },
      { label: 'Coffee beans', href: '#coffee' },
      { label: 'Gift cards', href: '#gift-cards' },
    ],
  },
  {
    title: 'Visit',
    links: [
      { label: 'Opening hours', href: '#hours' },
      { label: 'Find us', href: '#map' },
      { label: 'Book a table', href: '#book' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Delivery', href: '#delivery' },
      { label: 'Allergens', href: '#allergens' },
      { label: 'Contact', href: '#contact' },
    ],
  },
]

// Link columns and a newsletter form. A checked tablecloth shows through the
// dark wherever the cursor goes.
export default function ColumnsFooter({
  brand = 'Crumb & Kettle',
  tagline = 'Sourdough, buns and filter coffee. Baked before you wake up.',
  columns = defaultColumns,
  onSubscribe,
  note = 'Open every day, 7 am to 4 pm',
  background = '#233b35',
  accent = '#f4b942',
  className = '',
}: ColumnsFooterProps) {
  const id = useId()
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'failed'>('idle')

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--gx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--gy', `${e.clientY - r.top}px`)
  }

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setState('sending')
    try {
      await onSubscribe?.(String(new FormData(e.currentTarget).get('email')))
      setState('done')
    } catch {
      setState('failed')
    }
  }

  const light = 'radial-gradient(circle 240px at var(--gx, 50%) var(--gy, 50%), black, transparent)'
  const focus =
    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current'
  return (
    <footer
      onPointerMove={onPointerMove}
      className={`group relative isolate w-full overflow-hidden text-[#f3ece1] ${className}`}
      style={{ background }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          backgroundImage: `linear-gradient(color-mix(in srgb, ${accent} 13%, transparent) 50%, transparent 50%), linear-gradient(90deg, color-mix(in srgb, ${accent} 13%, transparent) 50%, transparent 50%)`,
          backgroundSize: '44px 44px',
          maskImage: light,
          WebkitMaskImage: light,
        }}
      />
      <div className="flex flex-wrap justify-between gap-x-16 gap-y-10 px-6 py-12 sm:px-10">
        <div className="w-full max-w-xs">
          <p className="text-2xl font-semibold tracking-tight">{brand}</p>
          <p className="mt-2 leading-relaxed opacity-85">{tagline}</p>
          <form onSubmit={submit} className="mt-6">
            <label htmlFor={id} className="text-sm font-semibold">
              One email a week, with this week&rsquo;s bakes
            </label>
            <div className="mt-2 flex gap-2">
              <input
                id={id}
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                className="min-w-0 flex-1 rounded-lg border border-white/40 bg-black/15 px-3 py-2 text-base outline-none placeholder:text-white/60 focus:border-white"
              />
              <button
                type="submit"
                disabled={state === 'sending'}
                className={`cursor-pointer rounded-lg px-4 font-semibold text-[#1a0e08] transition-transform active:scale-95 disabled:opacity-60 motion-reduce:transition-none ${focus}`}
                style={{ background: accent }}
              >
                Sign up
              </button>
            </div>
            {/* Always there, so the footer keeps its height when a message appears */}
            <p role="status" className="mt-2 min-h-5 text-sm">
              {state === 'done' && 'You are on the list.'}
              {state === 'failed' && 'That did not work. Please try again.'}
            </p>
          </form>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-14 gap-y-8">
          {columns.map((column) => (
            <div key={column.title}>
              <p className="font-semibold" style={{ color: accent }}>
                {column.title}
              </p>
              <ul className="mt-3 space-y-2">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} className={`underline-offset-4 hover:underline ${focus}`}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-white/20 px-6 py-4 text-sm sm:px-10">
        <p>
          © {new Date().getFullYear()} {brand}
        </p>
        <p>{note}</p>
      </div>
    </footer>
  )
}
