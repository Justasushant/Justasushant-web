import { Fragment } from 'react'

interface MarqueeTextProps {
  items: string[]
  /** Seconds for one full loop */
  speed?: number
  reverse?: boolean
  outlineColor?: string
  separator?: string
  /** Fill of the outlined words. Set it to your page colour if the font shows its inner lines */
  outlineFill?: string
  /** Colour of the separator */
  separatorColor?: string
  className?: string
}

export default function MarqueeText({
  items,
  speed = 24,
  reverse = false,
  outlineColor = 'currentColor',
  outlineFill = 'transparent',
  separator = '/',
  separatorColor = '#ff7a2e',
  className = '',
}: MarqueeTextProps) {
  // The row is drawn twice so the loop is seamless. Each copy is at least as
  // wide as the container, so a short list never leaves a gap.
  const row = (copy: boolean) => (
    <div
      aria-hidden={copy}
      className="flex min-w-full shrink-0 items-center justify-around gap-[0.6em] pr-[0.6em] group-hover:[animation-play-state:paused]"
      style={{
        animation: `marquee-text-scroll ${speed}s linear infinite`,
        animationDirection: reverse ? 'reverse' : 'normal',
      }}
    >
      {items.map((item, i) => (
        <Fragment key={i}>
          <span
            style={i % 2 === 1 ? { WebkitTextStroke: `0.045em ${outlineColor}`, WebkitTextFillColor: outlineFill, paintOrder: 'stroke fill' } : undefined}
          >
            {item}
          </span>
          <span aria-hidden style={{ color: separatorColor }}>
            {separator}
          </span>
        </Fragment>
      ))}
    </div>
  )

  return (
    <div className={`group flex overflow-hidden whitespace-nowrap ${className}`}>
      <style>{`@media (prefers-reduced-motion: no-preference) { @keyframes marquee-text-scroll { to { transform: translateX(-100%) } } }`}</style>
      {row(false)}
      {row(true)}
    </div>
  )
}
