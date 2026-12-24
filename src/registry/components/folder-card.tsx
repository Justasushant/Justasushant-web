import type { CSSProperties } from 'react'

interface FolderCardProps {
  title: string
  subtitle?: string
  color?: string
  /** What pops out: a colour or a picture address for each sheet, back to front */
  papers?: string[]
  /** Turns the folder into a link */
  href?: string
  onClick?: () => void
  className?: string
}

export default function FolderCard({
  title,
  subtitle,
  color = '#f4b942',
  papers = ['#ffffff', '#f3ece1', '#e6dac8'],
  href,
  onClick,
  className = '',
}: FolderCardProps) {
  const back = `color-mix(in srgb, ${color} 74%, black)`
  const Tag = href ? 'a' : 'button'

  return (
    <Tag
      {...(href ? { href } : { type: 'button' })}
      onClick={onClick}
      className={`group flex w-56 cursor-pointer flex-col items-center rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-current ${className}`}
    >
      <span aria-hidden className="relative block h-40 w-52 [perspective:900px]">
        {/* Back of the folder with its tab */}
        <span className="absolute inset-x-0 bottom-0 h-36 rounded-xl rounded-tl-none" style={{ background: back }}>
          <span className="absolute -top-4 left-0 h-5 w-20 rounded-t-lg" style={{ background: back }} />
        </span>
        {/* Sheets rise and fan out on hover or focus */}
        {papers.map((paper, i) => {
          const spread = i - (papers.length - 1) / 2
          const plain = /^(#|rgb|hsl|oklch)/.test(paper)
          return (
            <span
              key={i}
              className="absolute bottom-4 left-1/2 h-28 w-40 rounded-md bg-cover bg-center shadow-[0_2px_8px_rgba(0,0,0,0.25)] transition-transform duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] [transform:translateX(-50%)] group-hover:[transform:translateX(calc(-50%_+_var(--tx)))_translateY(var(--ty))_rotate(var(--r))] group-focus-visible:[transform:translateX(calc(-50%_+_var(--tx)))_translateY(var(--ty))_rotate(var(--r))] motion-reduce:transition-none"
              style={
                {
                  [plain ? 'backgroundColor' : 'backgroundImage']: plain ? paper : `url("${paper}")`,
                  '--tx': `${spread * 28}px`,
                  '--ty': `${-44 + Math.abs(spread) * 6}px`,
                  '--r': `${spread * 8}deg`,
                  transitionDelay: `${i * 40}ms`,
                } as CSSProperties
              }
            />
          )
        })}
        {/* Front flap tilts open */}
        <span
          className="absolute inset-x-0 bottom-0 h-28 origin-bottom rounded-xl shadow-[0_-3px_10px_rgba(0,0,0,0.18)] transition-transform duration-500 ease-out group-hover:[transform:rotateX(-35deg)] group-focus-visible:[transform:rotateX(-35deg)] motion-reduce:transition-none"
          style={{ background: color }}
        />
      </span>
      <span className="mt-4 font-semibold">{title}</span>
      {subtitle && <span className="text-sm opacity-70">{subtitle}</span>}
    </Tag>
  )
}
