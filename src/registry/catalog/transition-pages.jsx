// Authored motion specimens: the content explains the mechanism being tested.
// Container units keep the same composition useful in cards and fullscreen.
const studies = {
  'diagonal-switch': [
    'Oblique cut',
    'A diagonal edge crosses the sheet. The incoming surface stays aligned behind it.',
    'clip-path',
    'polygon',
  ],
  'panel-switch': [
    'Panel assembly',
    'Five crops arrive separately, then their gutters close into a single surface.',
    'stagger',
    'assemble',
  ],
  'parallax-scroll': [
    'Depth & pace',
    'The sheet moves with your scroll. Its contents lag by a small, fixed proportion.',
    'scrollTop',
    'offset × 0.16',
  ],
  'horizontal-scroll': [
    'Across the track',
    'A vertical gesture becomes horizontal travel, one sheet at a time.',
    'deltaY',
    'translateX',
  ],
  'snap-scroll': [
    'A place to stop',
    'Native scrolling settles on the nearest sheet without a custom wheel lock.',
    'scroll-snap',
    'start',
  ],
  'stack-scroll': [
    'Surface order',
    'The next sheet advances over the current one. Depth follows reading order.',
    'position',
    'sticky',
  ],
  'book-flip': [
    'The hinge',
    'The left edge stays still while the rest of the surface turns around it.',
    'transform-origin',
    'left center',
  ],
  'cube-rotate': [
    'Around the edge',
    'Adjacent surfaces share an edge. A quarter turn brings the next face forward.',
    'perspective',
    'rotateX',
  ],
  'circle-reveal': [
    'An opening',
    'A circular aperture grows until the new sheet fills the frame.',
    'clip-path',
    'circle',
  ],
  'split-reveal': [
    'Two halves',
    'The outgoing sheet separates at its centre to expose the surface underneath.',
    'overflow',
    'translate',
  ],
  'mosaic-switch': [
    'Piece by piece',
    'Small regions change in sequence while the page keeps its original alignment.',
    'grid',
    'delay',
  ],
  'glitch-switch': [
    'Signal break',
    'A brief displacement interrupts the outgoing image before the next resolves.',
    'displacement',
    'reset',
  ],
  'swing-switch': [
    'Off its axis',
    'A corner becomes the pivot. The page lifts away to make room for the next.',
    'transform-origin',
    'corner',
  ],
  'blur-switch': [
    'Out of focus',
    'The surface loses focus during the swap and resolves on the next sheet.',
    'filter',
    'blur',
  ],
  'tear-switch': [
    'The seam',
    'Two irregular edges separate, carrying the outgoing surface out of view.',
    'mask',
    'separate',
  ],
  'tear-reveal': [
    'Ribbon study',
    'Narrow regions peel away in sequence to reveal a continuous sheet beneath.',
    'strips',
    'reveal',
  ],
  'depth-zoom': [
    'Through the stack',
    'The camera advances between aligned planes without changing their reading order.',
    'translateZ',
    'perspective',
  ],
  'zoom-switch': [
    'A closer view',
    'Scale changes connect two surfaces while their centres stay aligned.',
    'scale',
    'centre',
  ],
}

function Diagram({ slug, phase, dark }) {
  const accent = dark ? '#eb703d' : '#302219'
  if (slug === 'panel-switch' || slug === 'mosaic-switch')
    return (
      <div className="grid size-full grid-cols-3 gap-[3%] p-[8%]">
        {Array.from({ length: 6 }, (_, i) => (
          <div
            key={i}
            className="border border-current/40"
            style={{
              background: i === phase ? accent : 'transparent',
              transform: `translateY(${phase === 1 ? (i % 3) * 12 : 0}%)`,
            }}
          />
        ))}
      </div>
    )
  if (
    slug === 'parallax-scroll' ||
    slug === 'depth-zoom' ||
    slug === 'zoom-switch'
  )
    return (
      <div
        className="flex size-full flex-col justify-center gap-[8%] overflow-hidden px-[8%] font-serif"
        style={{ fontSize: '9cqw', lineHeight: 1 }}
      >
        {['Near', 'Middle', 'Far'].map((word, i) => (
          <span
            key={word}
            style={{
              opacity: 1 - i * 0.25,
              transform: `translateX(${(phase - 1) * i * 8}%)`,
              fontSize: `${100 - i * 20}%`,
            }}
          >
            {word}
          </span>
        ))}
      </div>
    )
  if (slug === 'diagonal-switch' || slug.includes('tear'))
    return (
      <div className="relative size-full overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background: accent,
            clipPath: `polygon(0 0, ${40 + phase * 40}% 0, 0 ${40 + phase * 40}%)`,
          }}
        />
        <div
          className="absolute inset-x-[12%] top-1/2 border-t border-current/60"
          style={{ transform: 'rotate(-45deg)' }}
        />
      </div>
    )
  if (slug === 'circle-reveal')
    return (
      <div className="grid size-full place-items-center">
        <div
          className="aspect-square rounded-full"
          style={{ width: `${20 + phase * 24}%`, background: accent }}
        />
      </div>
    )
  if (slug === 'book-flip' || slug === 'swing-switch' || slug === 'cube-rotate')
    return (
      <div className="relative size-full p-[12%]" style={{ perspective: 500 }}>
        <div
          className="size-full border-l-2 border-current"
          style={{
            background: accent,
            transformOrigin: 'left center',
            transform: `rotateY(${-phase * 24}deg)`,
          }}
        />
        <span className="absolute bottom-[8%] left-[12%] font-mono text-[1.5cqw]">
          fixed hinge
        </span>
      </div>
    )
  return (
    <div className="flex size-full items-center gap-[6%] overflow-hidden p-[12%]">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="h-3/4 w-1/3 border border-current/40"
          style={{
            background: i === phase % 3 ? accent : 'transparent',
            transform: `translateY(${phase === 1 ? (i - 1) * 18 : 0}%)`,
          }}
        />
      ))}
    </div>
  )
}

function Sheet({ slug, label, phase, study }) {
  const [title, description, property, value] = study
  const dark = phase === 1 || phase === 3
  const ink = dark ? '#f1e8dc' : '#28190f'
  const paper = dark ? '#211a15' : phase === 2 ? '#eb703d' : '#f1e8dc'
  const stages = [
    'Initial surface',
    'In transition',
    'Arriving surface',
    'Return gesture',
  ]
  return (
    <section
      className="@container relative size-full overflow-hidden"
      style={{ background: paper, color: ink }}
    >
      <div className="flex h-full flex-col" style={{ padding: '5cqmin 7cqw' }}>
        <header
          className="flex items-center justify-between border-b border-current/25 pb-3 font-mono"
          style={{ fontSize: 'clamp(9px,1.5cqw,12px)' }}
        >
          <span>Sushant / Motion studies</span>
          <span>{String(phase + 1).padStart(2, '0')} — 04</span>
        </header>
        <div
          className="grid min-h-0 flex-1 grid-cols-[1.2fr_1fr] items-center"
          style={{ gap: '5cqw' }}
        >
          <div>
            <p
              className="font-mono opacity-60"
              style={{ fontSize: 'clamp(9px,1.5cqw,12px)' }}
            >
              {stages[phase]}
            </p>
            <h2
              className="mt-3 font-serif"
              style={{
                fontSize: 'clamp(24px,7.3cqw,84px)',
                lineHeight: 1.02,
                letterSpacing: '-.035em',
              }}
            >
              {title}
            </h2>
            <p
              className="mt-4 max-w-sm opacity-75"
              style={{ fontSize: 'clamp(10px,1.8cqw,17px)', lineHeight: 1.6 }}
            >
              {description}
            </p>
          </div>
          <div
            aria-hidden
            className="relative aspect-[3/4] border border-current/30"
            style={{ background: dark ? '#352b23' : '#e0c9b4' }}
          >
            <Diagram slug={slug} phase={phase} dark={dark} />
            <span
              className="absolute bottom-2 left-3 font-mono"
              style={{ fontSize: 'max(8px,1.2cqw)' }}
            >
              A → B / {property}
            </span>
          </div>
        </div>
        <footer
          className="flex justify-between gap-3 border-t border-current/25 pt-3 font-mono"
          style={{ fontSize: 'clamp(8px,1.4cqw,12px)' }}
        >
          <span>{label}</span>
          <span>
            {property}: {value}
          </span>
        </footer>
      </div>
    </section>
  )
}

export const demoPagesFor = (slug, label) =>
  Array.from({ length: 4 }, (_, phase) => (
    <Sheet
      key={phase}
      slug={slug}
      label={label}
      phase={phase}
      study={studies[slug] || studies['snap-scroll']}
    />
  ))
