import type { CSSProperties } from 'react'

interface FocusCard {
  title: string
  subtitle?: string
  /** Address of a picture */
  image?: string
  /** Shown while the picture loads, or instead of one */
  color?: string
  /** Turns the card into a link */
  href?: string
}

interface FocusCardsProps {
  cards: FocusCard[]
  /** Blur applied to the cards you're not looking at, in px */
  blur?: number
  className?: string
}

// Pointing at one card, or tabbing to it, pushes the others out of focus.
// It is all CSS: the grid knows when something inside it is hovered or focused.
export default function FocusCards({ cards, blur = 4, className = '' }: FocusCardsProps) {
  return (
    <ul className={`focus-cards grid w-full max-w-3xl grid-cols-2 gap-3 sm:grid-cols-3 ${className}`}>
      <style>{`
        .focus-cards > li { transition: filter .3s ease, opacity .3s ease, scale .3s ease }
        @media (hover: hover) {
          .focus-cards:has(> li:hover) > li:not(:hover) { filter: blur(var(--focus-blur)) saturate(.6); opacity: .65; scale: .97 }
        }
        .focus-cards:has(:focus-visible) > li:not(:focus-within) { filter: blur(var(--focus-blur)) saturate(.6); opacity: .65; scale: .97 }
        @media (prefers-reduced-motion: reduce) { .focus-cards > li { transition: none; scale: 1 !important } }
      `}</style>
      {cards.map((card) => {
        const Tag = card.href ? 'a' : 'div'
        return (
          <li key={card.title} style={{ '--focus-blur': `${blur}px` } as CSSProperties}>
            <Tag
              href={card.href}
              className="relative block aspect-[4/5] overflow-hidden rounded-xl bg-cover bg-center text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
              style={{
                backgroundColor: card.color ?? '#3a2f27',
                backgroundImage: card.image ? `url("${card.image}")` : undefined,
              }}
            >
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 pt-12">
                <span className="block text-lg font-semibold leading-tight">{card.title}</span>
                {card.subtitle && <span className="block text-sm text-white/85">{card.subtitle}</span>}
              </span>
            </Tag>
          </li>
        )
      })}
    </ul>
  )
}
