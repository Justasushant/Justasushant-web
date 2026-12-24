import { useId, useRef } from 'react'

interface DistortedButtonProps {
  label?: string
  color?: string
  /** How far the wave bends the button, in px */
  strength?: number
  onClick?: () => void
  className?: string
}

// An SVG displacement filter sends one rubbery wave through the button
export default function DistortedButton({
  label = 'Distort',
  color = '#f4b942',
  strength = 36,
  onClick,
  className = '',
}: DistortedButtonProps) {
  const id = useId().replace(/[^a-z0-9]/gi, '')
  const wave = useRef<SVGAnimateElement>(null)

  const wobble = () => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) wave.current?.beginElement()
  }

  return (
    <button
      type="button"
      onPointerEnter={(e) => e.pointerType !== 'touch' && wobble()}
      onClick={() => {
        wobble()
        onClick?.()
      }}
      className={`relative cursor-pointer rounded-xl font-bold text-[#1a0e08] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current ${className}`}
    >
      <svg width="0" height="0" className="absolute" aria-hidden>
        <filter id={id} x="-50%" y="-100%" width="200%" height="300%">
          <feTurbulence baseFrequency=".016 .035" numOctaves="2" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G">
            <animate
              ref={wave}
              attributeName="scale"
              values={[0, strength, -strength * 0.6, strength * 0.3, 0].join(';')}
              dur=".65s"
              begin="indefinite"
            />
          </feDisplacementMap>
        </filter>
      </svg>
      <span className="block rounded-xl px-10 py-4" style={{ background: color, filter: `url(#${id})` }}>
        {label}
      </span>
    </button>
  )
}
