import { useId, useState } from 'react'

interface RatingProps {
  max?: number
  defaultValue?: number
  /** Text shown for each score, from 1 up. Used when there is one per star */
  labels?: string[]
  onChange?: (value: number) => void
  color?: string
  className?: string
}

// Built on real radio buttons, so arrow keys and screen readers work for free
export default function Rating({
  max = 5,
  defaultValue = 0,
  labels = ['Terrible', 'Meh', 'Okay', 'Great', 'Loved it'],
  onChange,
  color = '#f4b942',
  className = '',
}: RatingProps) {
  const [value, setValue] = useState(Math.min(defaultValue, max))
  const [hover, setHover] = useState(0)
  // Bumping this key replays the pop animation on the chosen star
  const [pop, setPop] = useState(0)
  const name = useId()
  const shown = hover || value
  const describe = (n: number) => (labels.length === max ? labels[n - 1] : `${n} of ${max}`)

  const choose = (n: number) => {
    setValue(n)
    setPop((p) => p + 1)
    onChange?.(n)
  }

  return (
    <div className={`flex flex-col items-center gap-3 ${className}`}>
      <style>{`@media (prefers-reduced-motion: no-preference) { @keyframes rating-pop { 0% { transform: scale(1) } 40% { transform: scale(1.35) rotate(-12deg) } 100% { transform: scale(1) } } }`}</style>
      <div role="radiogroup" aria-label="Rating" className="flex flex-wrap justify-center" onPointerLeave={() => setHover(0)}>
        {Array.from({ length: max }, (_, i) => {
          const n = i + 1
          const filled = n <= shown
          return (
            <label
              key={n}
              onPointerEnter={(e) => e.pointerType !== 'touch' && setHover(n)}
              className="cursor-pointer rounded-lg p-1 transition-transform hover:scale-110 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-current motion-reduce:transition-none"
            >
              <input
                type="radio"
                name={name}
                value={n}
                checked={value === n}
                onChange={() => choose(n)}
                className="sr-only"
              />
              <span className="sr-only">{describe(n)}</span>
              <svg
                key={n === value ? pop : 'still'}
                aria-hidden
                viewBox="0 0 24 24"
                className="size-10"
                style={{ animation: n === value && pop ? 'rating-pop 0.45s ease-out' : undefined }}
              >
                <path
                  d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"
                  fill={filled ? color : 'transparent'}
                  stroke={filled ? color : '#8f8275'}
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                  style={{ transition: 'fill 0.2s, stroke 0.2s' }}
                />
              </svg>
            </label>
          )
        })}
      </div>
      <p aria-hidden className="h-6 font-medium text-[#d9cfc3]">
        {shown ? describe(shown) : 'Rate it'}
      </p>
    </div>
  )
}
