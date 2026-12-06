import { useId, useState } from 'react'
interface Props {
  color?: string
  speed?: number
  images?: string[]
  className?: string
}
// An original expanding glass lens. Supply your own images; the default uses local artwork.
export default function LiquidSwap({
  color = '#ff783d',
  speed = 1,
  images = ['/og-image.png', '/coneiz-logo.webp'],
  className = '',
}: Props) {
  const [index, setIndex] = useState(0)
  const id = useId().replace(/:/g, '')
  const list = images.length ? images : ['/og-image.png']
  return (
    <div
      className={`absolute inset-0 overflow-hidden bg-[#19120e] ${className}`}
    >
      <style>{`@keyframes lens-${id} { from { clip-path: circle(0% at 50% 50%); transform: scale(1.12) } to { clip-path: circle(75% at 50% 50%); transform: scale(1) } } @media(prefers-reduced-motion:reduce){.lens-${id}{animation:none!important}}`}</style>
      <img
        src={list[(index + list.length - 1) % list.length]}
        alt=""
        className="absolute size-full object-cover opacity-50"
      />
      <img
        key={index}
        src={list[index % list.length]}
        alt={`Portfolio artwork ${(index % list.length) + 1}`}
        className={`lens-${id} absolute size-full object-contain p-8`}
        style={{
          animation: `lens-${id} ${speed > 0 ? 1.2 / speed : 0}s cubic-bezier(.2,.7,.2,1) both`,
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[38%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full border border-white/40"
        style={{
          background:
            'radial-gradient(circle at 30% 20%,#ffffff77,transparent 38%),radial-gradient(circle at 60% 80%,#ffffff22,transparent 65%)',
          boxShadow: `inset 0 0 25px #ffffff44, 0 12px 40px #00000055`,
          backdropFilter: 'blur(2px) saturate(1.5)',
        }}
      >
        <span className="absolute left-[22%] top-[12%] h-[16%] w-[35%] -rotate-45 rounded-full bg-white/50 blur-sm" />
      </div>
      <button
        onClick={() => setIndex((i) => i + 1)}
        className="absolute bottom-5 left-1/2 min-h-11 -translate-x-1/2 rounded-full border border-white/30 bg-black/60 px-5 text-sm text-white backdrop-blur-md"
        style={{ boxShadow: `inset 0 1px 12px ${color}44` }}
      >
        Swap artwork ↗
      </button>
    </div>
  )
}
