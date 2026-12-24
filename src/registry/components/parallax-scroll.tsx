import { Children, useEffect, useRef } from 'react'
import type { ReactNode } from 'react'

interface ParallaxScrollProps {
  /** Each child is one full-size page */
  children: ReactNode
  /** How far a page lags behind the scroll, 0 (none) – 0.5 (deep) */
  depth?: number
  /** Scroll to the next page automatically every n ms */
  autoPlay?: number
  className?: string
}

const scrollBehavior = (): ScrollBehavior =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'

// Each page moves slower than the scroll, so the next one slides up over it
export default function ParallaxScroll({
  children,
  depth = 0.3,
  autoPlay,
  className = '',
}: ParallaxScrollProps) {
  const pages = Children.toArray(children)
  const scrollRef = useRef<HTMLDivElement>(null)
  const contentRefs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const el = scrollRef.current
    if (!el || scrollBehavior() === 'instant') return
    let frame = 0
    const update = () => {
      const h = Math.max(1, el.clientHeight)
      contentRefs.current.forEach((node, i) => {
        if (!node) return
        const offset = Math.max(-h, Math.min(h, el.scrollTop - i * h))
        node.style.transform = `translateY(${offset * depth}px)`
      })
    }
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }
    update()
    el.addEventListener('scroll', onScroll, { passive: true })
    const observer = new ResizeObserver(onScroll)
    observer.observe(el)
    return () => {
      observer.disconnect()
      el.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [depth])

  useEffect(() => {
    const el = scrollRef.current
    if (!autoPlay || !el) return
    const id = setInterval(() => {
      const atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 2
      el.scrollTo({ top: atEnd ? 0 : el.scrollTop + el.clientHeight, behavior: scrollBehavior() })
    }, autoPlay)
    return () => clearInterval(id)
  }, [autoPlay])

  return (
    <div
      ref={scrollRef}
      role="region"
      aria-label="Pages"
      tabIndex={0}
      className={`relative size-full overflow-y-auto bg-neutral-950 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-400 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${className}`}
    >
      {pages.map((page, i) => (
        <section key={i} className="h-full overflow-hidden">
          <div
            ref={(node) => {
              contentRefs.current[i] = node
            }}
            className="size-full will-change-transform"
          >
            {page}
          </div>
        </section>
      ))}
    </div>
  )
}
