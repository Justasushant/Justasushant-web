import { useEffect, useState } from 'react'

interface DeployStep {
  label: string
  /** Small text shown once the step is done (optional) */
  detail?: string
}

interface DeployLoopProps {
  steps: DeployStep[]
  project?: string
  /** Shown when the deploy is ready */
  url?: string
  /** Time each step takes, in ms */
  stepTime?: number
  /** Milliseconds to wait before the loop starts over */
  pause?: number
  accent?: string
  className?: string
}

export default function DeployLoop({
  steps,
  project = 'portfolio',
  url = 'sushant.coneiz.com',
  stepTime = 1200,
  pause = 3500,
  accent = '#8fc79a',
  className = '',
}: DeployLoopProps) {
  // Index of the step that is running; steps.length means everything is done
  const [current, setCurrent] = useState(0)
  const done = current >= steps.length

  useEffect(() => {
    // Without motion the finished deploy is simply there
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCurrent(steps.length)
      return
    }
    const timeout = setTimeout(
      () => setCurrent((c) => (c >= steps.length ? 0 : c + 1)),
      done ? pause : stepTime,
    )
    return () => clearTimeout(timeout)
  }, [current, done, steps.length, stepTime, pause])

  const progress = steps.length ? Math.min(current / steps.length, 1) : 0

  return (
    <div
      className={`w-full max-w-md overflow-hidden rounded-xl bg-[#1d1713] text-left text-[#f3ece1] ${className}`}
    >
      <style>{`@keyframes deploy-loop-spin { to { transform: rotate(360deg) } }`}</style>
      <div className="flex items-center justify-between gap-3 px-5 pb-4 pt-5">
        <div className="min-w-0">
          <p className="truncate font-semibold">
            {done ? 'Deployed' : 'Deploying'} {project}
          </p>
          <p className="text-sm text-[#b5a89b]">from branch main</p>
        </div>
        <span
          className="shrink-0 text-sm font-semibold tabular-nums"
          style={{ color: done ? accent : '#f4b942' }}
        >
          {done ? 'Ready' : `${current} of ${steps.length}`}
        </span>
      </div>

      <div className="h-1 bg-white/10">
        <div
          className="h-full transition-[width] duration-700 ease-out motion-reduce:transition-none"
          style={{ width: `${progress * 100}%`, background: accent }}
        />
      </div>

      <ul className="space-y-3 p-5 font-mono text-[13px]">
        {steps.map((step, i) => {
          const state = i < current ? 'done' : i === current ? 'running' : 'waiting'
          return (
            <li key={i} className="flex items-start gap-3">
              <span className="mt-0.5 grid size-4 shrink-0 place-items-center">
                {state === 'done' && (
                  <svg
                    viewBox="0 0 24 24"
                    className="size-4"
                    fill="none"
                    stroke={accent}
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12l5 5L20 7" />
                  </svg>
                )}
                {state === 'running' && (
                  <span
                    className="size-3.5 rounded-full border-2 border-white/20"
                    style={{ borderTopColor: accent, animation: 'deploy-loop-spin 0.7s linear infinite' }}
                  />
                )}
                {state === 'waiting' && <span className="size-1.5 rounded-full bg-[#6b5d51]" />}
              </span>
              <span className="min-w-0">
                <span className={state === 'waiting' ? 'text-[#9c8f82]' : ''}>{step.label}</span>
                {step.detail && (
                  <span className={`block break-all text-xs text-[#b5a89b] ${state === 'done' ? '' : 'invisible'}`}>
                    {step.detail}
                  </span>
                )}
              </span>
            </li>
          )
        })}
      </ul>

      <div
        className={`flex items-center justify-between gap-4 bg-[#2f2620] px-5 py-3 text-sm transition-opacity duration-500 ${
          done ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <span className="text-[#c4b8ab]">Live at</span>
        <a
          href={`https://${url}`}
          target="_blank"
          rel="noreferrer"
          tabIndex={done ? 0 : -1}
          className="truncate font-semibold underline underline-offset-4"
          style={{ color: accent }}
        >
          {url}
        </a>
      </div>
    </div>
  )
}
