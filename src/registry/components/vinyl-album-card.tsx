import { useState } from 'react'

export interface VinylAlbumCardProps {
  title?: string
  artist?: string
  releaseType?: string
  year?: string
  coverImage?: string
  showDetails?: boolean
}

// Independent record-and-sleeve layout with CSS grooves and rotation.
export default function VinylAlbumCard({
  title = 'Listen Together',
  artist = 'Sushant Sharma',
  releaseType = 'Single',
  year = '2026',
  coverImage,
  showDetails = true,
}: VinylAlbumCardProps) {
  const [active, setActive] = useState(false)
  return (
    <div
      className="relative grid size-full place-items-center overflow-hidden bg-[#171421] text-white"
      style={{ containerType: 'size' }}
    >
      <button
        type="button"
        aria-label={title + ' record sleeve'}
        aria-pressed={active}
        onClick={() => setActive((value) => !value)}
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') setActive(true)
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse') setActive(false)
        }}
        className="relative cursor-pointer border-0 bg-transparent outline-offset-8"
        style={{ width: 'min(54cqw, 66cqh)', marginRight: 'min(12cqw, 10cqh)', aspectRatio: 1 }}
      >
        <span
          data-vinyl-slide=""
          className="absolute inset-0 rounded-full transition-transform duration-500 motion-reduce:transition-none"
          style={{ transform: active ? 'translateX(48%)' : 'translateX(16%)' }}
        >
          <span
            data-vinyl-record=""
            className="absolute inset-0 flex items-center justify-center rounded-full border border-[#49464c] shadow-xl motion-safe:animate-spin"
            style={{
              background:
                'repeating-radial-gradient(circle,#1a191e 0px,#28262c 2px,#17161b 3px,#17161b 5px)',
              animationDuration: '4s',
              animationPlayState: active ? 'running' : 'paused',
            }}
          >
            <span
              className="absolute inset-0 rounded-full"
              style={{
                background:
                  'conic-gradient(from 35deg,transparent,#ffffff23,transparent 28%,#ffffff0d 50%,transparent 75%)',
              }}
            />
            <span className="relative grid size-[34%] place-items-center overflow-hidden rounded-full bg-[#d59d85]">
              {coverImage && (
                <img src={coverImage} alt="" className="absolute inset-0 size-full object-cover" />
              )}
              <span className="relative size-[12%] rounded-full bg-[#18171b] ring-1 ring-white/30" />
            </span>
          </span>
        </span>
        <span className="absolute inset-0 z-10 grid place-items-center overflow-hidden rounded-md bg-[#31283c] shadow-2xl">
          {coverImage ? (
            <img src={coverImage} alt={title + ' artwork'} className="size-full object-cover" />
          ) : (
            <span className="p-4 text-center text-xl font-semibold">{title}</span>
          )}
        </span>
      </button>
      {showDetails && (
        <div className="pointer-events-none absolute inset-x-4 bottom-[5%] text-center">
          <div className="text-sm font-semibold">{title}</div>
          <div className="text-xs text-white/60">
            {artist} · {releaseType} · {year}
          </div>
        </div>
      )}
    </div>
  )
}
