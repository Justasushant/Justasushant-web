import { useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'

interface AnimatedTabsProps {
  tabs: string[]
  defaultIndex?: number
  onChange?: (index: number) => void
  pillColor?: string
  activeTextColor?: string
  className?: string
}

export default function AnimatedTabs({
  tabs,
  defaultIndex = 0,
  onChange,
  pillColor = '#f3ece1',
  activeTextColor = '#1a0e08',
  className = '',
}: AnimatedTabsProps) {
  const [active, setActive] = useState(Math.min(defaultIndex, tabs.length - 1))
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null)
  const list = useRef<HTMLDivElement>(null)
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  // Slide the pill to the active tab, and measure again when a web font loads
  // or the tabs change size
  useLayoutEffect(() => {
    const el = refs.current[active]
    if (!el) return
    const measure = () => setPill({ left: el.offsetLeft, width: el.offsetWidth })
    measure()
    const observer = new ResizeObserver(measure)
    if (list.current) observer.observe(list.current)
    observer.observe(el)
    return () => observer.disconnect()
  }, [active, tabs])

  const select = (i: number) => {
    setActive(i)
    onChange?.(i)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    const last = tabs.length - 1
    const next = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[e.key]
    if (next === undefined) return
    e.preventDefault()
    select(next)
    refs.current[next]?.focus()
  }

  return (
    <div
      ref={list}
      role="tablist"
      onKeyDown={onKeyDown}
      className={`relative inline-flex max-w-full overflow-x-auto rounded-full border border-white/10 bg-[#2a211b] p-1 [scrollbar-width:none] ${className}`}
    >
      {pill && (
        <span
          aria-hidden
          className="absolute inset-y-1 rounded-full transition-all duration-500 ease-[cubic-bezier(.34,1.4,.64,1)] motion-reduce:transition-none"
          style={{ ...pill, background: pillColor }}
        />
      )}
      {tabs.map((tab, i) => (
        <button
          key={tab}
          ref={(el) => {
            refs.current[i] = el
          }}
          type="button"
          role="tab"
          aria-selected={active === i}
          tabIndex={active === i ? 0 : -1}
          onClick={() => select(i)}
          className={`relative shrink-0 cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#ff7a2e] ${
            active === i ? '' : 'text-[#c4b8ab] hover:text-white'
          }`}
          style={active === i ? { color: activeTextColor } : undefined}
        >
          {tab}
        </button>
      ))}
    </div>
  )
}
