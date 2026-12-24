import { useEffect, useState } from 'react'

interface ToastItem {
  id: number
  title: string
  description?: string
}

// A tiny event bus, so you can call toast() from anywhere in your app
let listeners: ((toast: ToastItem) => void)[] = []
let nextId = 0

export function toast(title: string, description?: string) {
  const item = { id: nextId++, title, description }
  listeners.forEach((listener) => listener(item))
}

interface ToastStackProps {
  /** How long each toast stays, in ms */
  duration?: number
  /** Position inside the nearest positioned parent instead of the viewport */
  contained?: boolean
  /** Colour of the tick */
  accent?: string
  className?: string
}

const HEIGHT = 72

export default function ToastStack({
  duration = 4000,
  contained = false,
  accent = '#ff7a2e',
  className = '',
}: ToastStackProps) {
  const [toasts, setToasts] = useState<(ToastItem & { expires: number })[]>([])
  const [expanded, setExpanded] = useState(false)
  const remove = (id: number) => setToasts((prev) => prev.filter((t) => t.id !== id))

  useEffect(() => {
    const add = (item: ToastItem) =>
      setToasts((prev) => [...prev, { ...item, expires: Date.now() + duration }].slice(-5))
    listeners.push(add)
    return () => {
      listeners = listeners.filter((l) => l !== add)
    }
  }, [duration])

  // Toasts leave one at a time, oldest first, and wait while you read them
  useEffect(() => {
    const oldest = toasts[0]
    if (!oldest || expanded) return
    const timer = setTimeout(() => remove(oldest.id), Math.max(500, oldest.expires - Date.now()))
    return () => clearTimeout(timer)
  }, [toasts, expanded])

  // The last toast can be closed from under the pointer, so nothing "leaves"
  useEffect(() => {
    if (!toasts.length) setExpanded(false)
  }, [toasts.length])

  return (
    <div
      role="status"
      onPointerEnter={() => setExpanded(true)}
      onPointerLeave={() => setExpanded(false)}
      onFocus={() => setExpanded(true)}
      onBlur={() => setExpanded(false)}
      className={`${contained ? 'absolute' : 'fixed'} bottom-5 right-5 z-50 w-80 max-w-[calc(100%-2.5rem)] ${className}`}
      // An empty stack takes no space, so it never blocks what is behind it
      style={{ height: toasts.length ? HEIGHT : 0 }}
    >
      <style>{`@media (prefers-reduced-motion: no-preference) { @keyframes toast-stack-in { from { transform: translateY(120%); opacity: 0 } } }`}</style>
      {toasts.map((t, i) => {
        // 0 is the newest toast, at the front of the stack
        const depth = toasts.length - 1 - i
        return (
          <div
            key={t.id}
            className="absolute inset-x-0 bottom-0 transition-all duration-300 ease-out motion-reduce:transition-none"
            style={{
              transform: expanded
                ? `translateY(${-depth * (HEIGHT + 6)}px)`
                : `translateY(${-depth * 12}px) scale(${1 - depth * 0.05})`,
              opacity: !expanded && depth > 2 ? 0 : 1,
              zIndex: 100 - depth,
            }}
          >
            <div
              className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#211a15] pl-4 pr-2 shadow-[0_12px_30px_-12px_rgba(0,0,0,.6)]"
              style={{ height: HEIGHT, animation: 'toast-stack-in 0.35s cubic-bezier(.2, .8, .2, 1)' }}
            >
              <svg aria-hidden viewBox="0 0 20 20" className="size-5 shrink-0">
                <circle cx="10" cy="10" r="10" fill={accent} />
                <path d="m5.8 10.3 2.8 2.8 5.6-6" fill="none" stroke="#1a0e08" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-white">{t.title}</p>
                {t.description && <p className="mt-0.5 truncate text-[13px] text-[#b5a89b]">{t.description}</p>}
              </div>
              <button
                type="button"
                aria-label={`Dismiss: ${t.title}`}
                onClick={() => remove(t.id)}
                className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-[#b5a89b] transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-current"
              >
                <svg aria-hidden viewBox="0 0 12 12" className="size-3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                  <path d="M2 2l8 8M10 2l-8 8" />
                </svg>
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
