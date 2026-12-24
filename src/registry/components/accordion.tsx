import { useId, useState } from 'react'
import type { ReactNode } from 'react'

interface AccordionItem {
  title: string
  content: ReactNode
}

interface AccordionProps {
  items: AccordionItem[]
  /** Index of the item open at first (null for none) */
  defaultOpen?: number | null
  /** Colour of the open item's icon */
  accent?: string
  className?: string
}

export default function Accordion({
  items,
  defaultOpen = 0,
  accent = '#ff7a2e',
  className = '',
}: AccordionProps) {
  const [open, setOpen] = useState<number | null>(defaultOpen)
  const id = useId()

  return (
    <div
      className={`w-full max-w-md divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#211a15] ${className}`}
    >
      {items.map((item, i) => {
        const isOpen = open === i
        return (
          <div key={i}>
            <h3>
              <button
                type="button"
                id={`${id}-title-${i}`}
                aria-expanded={isOpen}
                aria-controls={`${id}-panel-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left font-medium text-white focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#ff7a2e]"
              >
                {item.title}
                <span
                  aria-hidden
                  className={`grid size-6 shrink-0 place-items-center rounded-full border transition-all duration-300 motion-reduce:transition-none ${
                    isOpen ? 'rotate-45 border-transparent text-[#1a0e08]' : 'border-white/20 text-[#b5a89b]'
                  }`}
                  style={{ background: isOpen ? accent : 'transparent' }}
                >
                  <svg viewBox="0 0 12 12" className="size-3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                    <path d="M6 1.5v9M1.5 6h9" />
                  </svg>
                </span>
              </button>
            </h3>
            {/* Animating grid rows from 0fr to 1fr gives a smooth auto-height */}
            <div
              id={`${id}-panel-${i}`}
              role="region"
              aria-labelledby={`${id}-title-${i}`}
              inert={!isOpen}
              className="grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none"
              style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
            >
              <div className="overflow-hidden">
                <div
                  className={`px-5 pb-5 text-sm leading-relaxed text-[#c4b8ab] transition-opacity duration-300 ${
                    isOpen ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  {item.content}
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
