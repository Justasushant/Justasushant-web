import type { ReactNode } from 'react'

interface GlassCardProps {
  children: ReactNode
  /** How frosted the glass is, in px */
  blur?: number
  /** Colour of the glass */
  tint?: string
  /** How strong the tint is, from 0 (clear) to 100 (solid) */
  opacity?: number
  className?: string
}

// Glass needs something to look through: place it over a photo or a drawing
export default function GlassCard({
  children,
  blur = 16,
  tint = '#1a0e08',
  opacity = 32,
  className = '',
}: GlassCardProps) {
  const filter = `blur(${blur}px) saturate(1.4)`
  return (
    <div
      className={`relative rounded-2xl p-6 ${className}`}
      style={{
        background: `color-mix(in srgb, ${tint} ${opacity}%, transparent)`,
        backdropFilter: filter,
        WebkitBackdropFilter: filter,
        // A bright top edge and a dim lower one, like light on the rim of a pane
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.45), inset 0 0 0 1px rgba(255,255,255,0.16)',
      }}
    >
      {children}
    </div>
  )
}
