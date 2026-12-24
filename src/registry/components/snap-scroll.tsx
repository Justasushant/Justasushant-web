import { Children, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

interface SnapScrollProps {
  /** Each child is one full-size page */
  children: ReactNode
  /** Scroll to the next page automatically every n ms */
  autoPlay?: number
  className?: string
}

const scrollBehavior = (): ScrollBehavior =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'

export default function SnapScroll({ children, autoPlay, className = '' }: SnapScrollProps) {
  const pages = Children.toArray(children)
  const scrollRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const onScroll = () => setActive(Math.round(el.scrollTop / Math.max(1, el.clientHeight)))
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const el = scrollRef.current
    if (!autoPlay || !el) return
    const id = setInterval(() => {
      const atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 2
      el.scrollTo({ top: atEnd ? 0 : el.scrollTop + el.clientHeight, behavior: scrollBehavior() })
    }, autoPlay)
    return () => clearInterval(id)
  }, [autoPlay])

  const goTo = (i: number) => {
    const el = scrollRef.current
    el?.scrollTo({ top: i * el.clientHeight, behavior: scrollBehavior() })
  }

  return (
    <div className={`relative size-full overflow-hidden bg-neutral-950 ${className}`}>
      <div
        ref={scrollRef}
        role="region"
        aria-label="Pages"
        tabIndex={0}
        className="size-full snap-y snap-mandatory overflow-y-auto focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-400 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {pages.map((page, i) => (
          <section key={i} className="h-full snap-start snap-always overflow-hidden">
            {/* The page settles into place once it snaps in */}
            <div
              className="size-full overflow-hidden transition-all duration-700 ease-out motion-reduce:transition-none"
              style={{
                transform: active === i ? 'scale(1)' : 'scale(0.9)',
                borderRadius: active === i ? '0px' : '32px',
                opacity: active === i ? 1 : 0.4,
              }}
            >
              {page}
            </div>
          </section>
        ))}
      </div>
      <PageDots count={pages.length} index={active} onSelect={goTo} />
    </div>
  )
}

function PageDots({
  count,
  index,
  onSelect,
}: {
  count: number
  index: number
  onSelect: (i: number) => void
}) {
  return (
    <div className="absolute right-2 top-1/2 z-30 flex -translate-y-1/2 flex-col">
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          aria-label={`Go to page ${i + 1}`}
          aria-current={i === index ? 'step' : undefined}
          onClick={() => onSelect(i)}
          className="group grid size-6 cursor-pointer place-items-center rounded-full focus-visible:outline focus-visible:bg-[#1a0e08] focus-visible:outline-2 focus-visible:outline-white"
        >
          <span
            className={`w-1.5 rounded-full bg-[#1a0e08] shadow-[0_0_0_1.5px_rgba(255,255,255,0.8)] transition-all duration-500 ${
              i === index ? 'h-5' : 'h-1.5 opacity-60 group-hover:opacity-100'
            }`}
          />
        </button>
      ))}
    </div>
  )
}
