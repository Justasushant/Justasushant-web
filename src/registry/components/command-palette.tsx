import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react'

interface Command {
  label: string
  group: string
  icon?: ReactNode
  shortcut?: string
  onSelect?: () => void
}

interface CommandPaletteProps {
  commands: Command[]
  placeholder?: string
  /** Position inside the nearest positioned parent instead of the viewport */
  contained?: boolean
  className?: string
}

export default function CommandPalette({
  commands,
  placeholder = 'Type a command or search…',
  contained = false,
  className = '',
}: CommandPaletteProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [shortcut, setShortcut] = useState('Ctrl K')
  const input = useRef<HTMLInputElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const id = useId()

  const words = query.trim().toLowerCase().split(/\s+/)
  const matches = commands.filter((c) => words.every((word) => `${c.label} ${c.group}`.toLowerCase().includes(word)))
  const groups = [...new Set(matches.map((c) => c.group))]
  // One flat list in the order it is drawn, so the arrow keys follow what you see
  const results = groups.flatMap((group) => matches.filter((c) => c.group === group))

  useEffect(() => {
    if (/mac|iphone|ipad/i.test(navigator.userAgent)) setShortcut('⌘K')
    // ⌘K / Ctrl+K toggles the palette from anywhere
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (!open) return
    const button = trigger.current
    setQuery('')
    setActive(0)
    input.current?.focus({ preventScroll: true })
    // Hand the focus back when the palette closes
    return () => button?.focus({ preventScroll: true })
  }, [open])

  // Keep the active row in view inside the list, without scrolling the page
  useEffect(() => {
    const box = list.current
    const row = box?.querySelector<HTMLElement>('[aria-selected="true"]')
    if (!box || !row) return
    const above = row.offsetTop - box.scrollTop
    if (above < 0) box.scrollTop = row.offsetTop
    else if (above + row.offsetHeight > box.clientHeight) box.scrollTop = row.offsetTop + row.offsetHeight - box.clientHeight
  }, [active, query, open])

  const choose = (command: Command) => {
    setOpen(false)
    command.onSelect?.()
  }

  const onInputKey = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    const last = results.length - 1
    if (e.key === 'Escape') {
      e.stopPropagation()
      setOpen(false)
    } else if (e.key === 'Tab') {
      // The input is the only stop, so Tab stays inside the dialog
      e.preventDefault()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => (a >= last ? 0 : a + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => (a <= 0 ? Math.max(0, last) : a - 1))
    } else if (e.key === 'Enter' && results[active]) {
      e.preventDefault()
      choose(results[active])
    }
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className={`flex w-64 cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-[#211a15] px-3 py-2.5 text-sm text-[#c4b8ab] transition-colors hover:border-white/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff7a2e] ${className}`}
      >
        <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        Search…
        <kbd className="ml-auto rounded-md border border-white/15 px-1.5 font-sans text-xs">{shortcut}</kbd>
      </button>

      {open && (
        <div
          onClick={() => setOpen(false)}
          className={`${contained ? 'absolute' : 'fixed'} inset-0 z-50 flex items-start justify-center bg-[#0d0805]/70 p-4 pt-[8%]`}
        >
          <style>{`@media (prefers-reduced-motion: no-preference) { @keyframes command-palette-in { from { opacity: 0; transform: scale(0.96) translateY(-8px) } } }`}</style>
          <div
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            className="flex max-h-full w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#211a15] shadow-2xl"
            style={{ animation: 'command-palette-in 0.18s ease-out' }}
          >
            <input
              ref={input}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setActive(0)
              }}
              onKeyDown={onInputKey}
              placeholder={placeholder}
              role="combobox"
              aria-label={placeholder}
              aria-expanded
              aria-controls={`${id}-list`}
              aria-activedescendant={results[active] ? `${id}-${active}` : undefined}
              autoComplete="off"
              className="w-full shrink-0 border-b border-white/10 bg-transparent px-5 py-4 text-base text-white outline-none placeholder:text-[#9c8f82]"
            />
            <div ref={list} id={`${id}-list`} role="listbox" aria-label="Commands" className="relative max-h-72 min-h-0 overflow-y-auto p-2">
              {results.length === 0 && (
                <p className="px-3 py-8 text-center text-sm text-[#b5a89b]">Nothing matches “{query}”</p>
              )}
              {groups.map((group) => (
                <div key={group} role="group" aria-label={group} className="mb-1">
                  <p aria-hidden className="px-3 pb-1 pt-2 text-xs font-medium text-[#9c8f82]">
                    {group}
                  </p>
                  {results.map((command, index) =>
                    command.group !== group ? null : (
                      <div
                        key={command.label}
                        id={`${id}-${index}`}
                        role="option"
                        aria-selected={index === active}
                        onPointerMove={() => setActive(index)}
                        onClick={() => choose(command)}
                        className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${
                          index === active ? 'bg-white/10 text-white' : 'text-[#d9cfc3]'
                        }`}
                      >
                        {command.icon && <span className="grid w-5 place-items-center">{command.icon}</span>}
                        {command.label}
                        {command.shortcut && (
                          <kbd className="ml-auto font-sans text-xs text-[#9c8f82]">{command.shortcut}</kbd>
                        )}
                      </div>
                    ),
                  )}
                </div>
              ))}
            </div>
            <div className="hidden shrink-0 gap-4 border-t border-white/10 px-5 py-2.5 text-xs text-[#9c8f82] sm:flex">
              <span>↑↓ to move</span>
              <span>Enter to run</span>
              <span>Esc to close</span>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
