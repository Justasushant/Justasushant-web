import type { CSSProperties } from 'react'

interface IphoneProps {
  /** Address of a screenshot. Portrait ones fit best */
  src?: string
  alt?: string
  /** Colour of the phone's body */
  frame?: string
  /** Colour behind the clock. Match the top of your screenshot */
  barColor?: string
  className?: string
}

// Black or white, whichever is readable on the given hex colour
const inkOn = (hex: string) => {
  const n = parseInt(hex.slice(1), 16)
  return (n >> 16) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 > 140 ? '#111111' : '#ffffff'
}

// An iPhone with a Dynamic Island, rounded screen corners and its side buttons.
// Everything is measured in cqw, a hundredth of the phone's own width, so it
// keeps its proportions at any size.
export default function Iphone({
  src,
  alt = 'App screenshot',
  frame = '#c9b8a5',
  barColor = '#f8f4ee',
  className = 'h-[88%]',
}: IphoneProps) {
  const button = (side: 'left' | 'right', top: string, height: string): CSSProperties => ({
    [side]: '-0.9cqw',
    top,
    height,
    width: '2cqw',
    borderRadius: '0.6cqw',
    background: `color-mix(in srgb, ${frame}, black 25%)`,
  })
  return (
    <div
      className={`relative max-w-full ${className}`}
      style={{ aspectRatio: '0.483', containerType: 'inline-size' }}
    >
      {/* Action button */}
      <span className="absolute" style={button('left', '16%', '3.6%')} />
      {/* Volume up */}
      <span className="absolute" style={button('left', '23%', '7%')} />
      {/* Volume down */}
      <span className="absolute" style={button('left', '31.5%', '7%')} />
      {/* Power */}
      <span className="absolute" style={button('right', '25%', '11%')} />
      <div
        className="absolute inset-0 flex"
        style={{
          padding: '3.6cqw',
          borderRadius: '17cqw',
          background: '#0c0c0d',
          // The metal band around the glass
          boxShadow: `inset 0 0 0 1.1cqw ${frame}, inset 0 0 0 1.4cqw color-mix(in srgb, ${frame}, white 25%), 0 6cqw 12cqw -6cqw rgba(0,0,0,0.5)`,
        }}
      >
        <div
          className="relative flex min-h-0 w-full flex-col overflow-hidden"
          style={{ borderRadius: '13.6cqw', background: barColor, color: inkOn(barColor) }}
        >
          <div
            aria-hidden
            className="relative flex shrink-0 items-center justify-between font-semibold leading-none"
            style={{ height: '14cqw', padding: '0 8.5cqw', fontSize: '4cqw' }}
          >
            <span>9:41</span>
            <span
              className="absolute left-1/2 -translate-x-1/2 rounded-full bg-black"
              style={{ top: '2.8cqw', width: '29cqw', height: '8.6cqw' }}
            />
            <svg viewBox="0 0 27 13" fill="none" stroke="currentColor" style={{ width: '6.4cqw' }}>
              <rect x="0.5" y="0.5" width="22" height="12" rx="3.8" opacity="0.45" />
              <rect x="2.2" y="2.2" width="15" height="8.6" rx="2.4" fill="currentColor" stroke="none" />
              <path d="M25 4.5v4" strokeLinecap="round" strokeWidth="1.6" opacity="0.45" />
            </svg>
          </div>
          {src && <img src={src} alt={alt} className="min-h-0 w-full flex-1 object-cover object-top" />}
          <span
            aria-hidden
            className="absolute left-1/2 -translate-x-1/2 rounded-full bg-black/80 ring-1 ring-white/40"
            style={{ bottom: '2.2cqw', width: '32cqw', height: '1.1cqw' }}
          />
        </div>
      </div>
    </div>
  )
}
