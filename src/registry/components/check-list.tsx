import { useState } from 'react'

interface CheckListProps {
  items?: string[]
  /** Items that start already done (by index) */
  defaultDone?: number[]
  color?: string
  title?: string
  className?: string
}

// A to-do list with crisp details: the tick draws itself, the label gets
// struck through from left to right, and the progress bar snaps forward
export default function CheckList({
  items = ['Sketch three rough ideas', 'Pick the odd one', 'Build it', 'Test it on a phone'],
  defaultDone = [0],
  color = '#ff7a2e',
  title = 'Today',
  className = '',
}: CheckListProps) {
  const [done, setDone] = useState<Set<number>>(() => new Set(defaultDone))
  const count = items.filter((_, i) => done.has(i)).length

  const toggle = (i: number) =>
    setDone((prev) => {
      const next = new Set(prev)
      if (!next.delete(i)) next.add(i)
      return next
    })

  return (
    <div className={`w-80 max-w-full rounded-2xl border border-white/10 bg-[#211a15] p-5 ${className}`}>
      <div className="flex items-baseline justify-between">
        <p className="text-lg font-semibold text-white">{title}</p>
        <p className="text-sm tabular-nums text-[#b5a89b]">
          {count} of {items.length}
        </p>
      </div>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full origin-left rounded-full transition-transform duration-300 ease-[cubic-bezier(.3,1.4,.5,1)] motion-reduce:transition-none"
          style={{ transform: `scaleX(${items.length ? count / items.length : 0})`, background: color }}
        />
      </div>
      <ul className="mt-4 space-y-1">
        {items.map((item, i) => {
          const checked = done.has(i)
          return (
            <li key={`${item}-${i}`}>
              <button
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => toggle(i)}
                className="group flex w-full cursor-pointer items-center gap-3 rounded-lg px-2 py-2.5 text-left text-sm transition-colors hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ff7a2e]"
              >
                <span
                  aria-hidden
                  className="grid size-5 shrink-0 place-items-center rounded-md border-2 transition-all duration-200 group-active:scale-75 motion-reduce:transition-none"
                  style={{
                    borderColor: checked ? color : 'rgba(255,255,255,0.35)',
                    background: checked ? color : 'transparent',
                  }}
                >
                  <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="#1a0e08" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                    <path
                      d="m5 12 5 5 9-10"
                      pathLength={1}
                      className="motion-reduce:!transition-none"
                      style={{
                        strokeDasharray: 1,
                        strokeDashoffset: checked ? 0 : 1,
                        opacity: checked ? 1 : 0,
                        transition: checked ? 'stroke-dashoffset 0.25s ease-out 0.08s' : 'opacity 0.1s',
                      }}
                    />
                  </svg>
                </span>
                {/* The line is drawn as a background, so it follows text that wraps */}
                <span
                  className={`bg-[linear-gradient(currentColor,currentColor)] bg-[position:0_55%] bg-no-repeat transition-[background-size,color] duration-300 ease-out motion-reduce:transition-none ${
                    checked ? 'bg-[length:100%_1.5px] text-[#9c8f82]' : 'bg-[length:0%_1.5px] text-[#f3ece1]'
                  }`}
                >
                  {item}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
