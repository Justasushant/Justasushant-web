interface SafariProps {
  /** Address of a screenshot. Landscape ones fit best */
  src?: string
  alt?: string
  /** Shown in the address field */
  url?: string
  /** Colour of the toolbar */
  frame?: string
  className?: string
}

const isLight = (hex: string) => {
  const n = parseInt(hex.slice(1), 16)
  return (n >> 16) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 > 140
}

const Icon = ({ d }: { d: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="size-[1.9cqw] min-h-3 min-w-3 shrink-0"
  >
    <path d={d} />
  </svg>
)

// A Safari window that fits itself into whatever box you put it in
export default function Safari({
  src,
  alt = 'Website screenshot',
  url = 'example.com',
  frame = '#efe9e1',
  className = '',
}: SafariProps) {
  const ink = isLight(frame) ? '#1a1410' : '#ffffff'
  return (
    <div className={`grid size-full place-items-center ${className}`} style={{ containerType: 'size' }}>
      <div style={{ width: 'min(92cqw, 130cqh)', aspectRatio: '1.52', containerType: 'inline-size' }}>
        <div
          className="flex size-full flex-col overflow-hidden rounded-[1.4cqw] shadow-[0_2cqw_4cqw_-1.5cqw_rgba(0,0,0,0.45),0_0_0_1px_rgba(0,0,0,0.18)]"
          style={{ background: frame, color: ink }}
        >
          <div aria-hidden className="flex h-[6cqw] min-h-7 shrink-0 items-center gap-[1.6cqw] px-[1.8cqw]">
            <div className="flex gap-[0.8cqw]">
              {['#ff5f57', '#febc2e', '#28c840'].map((color) => (
                <span
                  key={color}
                  className="size-[1.35cqw] min-h-2 min-w-2 rounded-full"
                  style={{ background: color }}
                />
              ))}
            </div>
            <div className="flex gap-[0.8cqw] opacity-60">
              <Icon d="M15 5l-7 7 7 7" />
              <Icon d="M9 5l7 7-7 7" />
            </div>
            <div
              className="mx-auto flex h-[3.6cqw] min-h-5 w-1/2 items-center justify-center gap-[0.6cqw] rounded-[0.9cqw] px-2 text-[max(9px,1.55cqw)]"
              style={{ background: `color-mix(in srgb, ${ink} 9%, transparent)` }}
            >
              <Icon d="M7 11V8a5 5 0 0110 0v3M6 11h12v9H6z" />
              <span className="truncate">{url}</span>
            </div>
            <div className="flex gap-[1cqw] opacity-60">
              <Icon d="M12 15V4M8 7.5L12 4l4 3.5M6 11v9h12v-9" />
              <Icon d="M12 5v14M5 12h14" />
            </div>
          </div>
          <div className="min-h-0 flex-1 bg-[#d9cfc3]">
            {src && <img src={src} alt={alt} className="size-full object-cover object-top" />}
          </div>
        </div>
      </div>
    </div>
  )
}
