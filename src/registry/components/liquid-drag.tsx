import { useRef, useState, type CSSProperties } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

type Item = {
  title: string
  image: string
  background?: string
  color?: string
  imageScale?: number
  alt?: string
}
interface Props {
  items?: Item[]
  initialIndex?: number
  duration?: number
  distortion?: number
  dispersion?: number
  shine?: number
  showArrows?: boolean
  rotateImages?: boolean
  loop?: boolean
  draggable?: boolean
  keyboard?: boolean
  dragSensitivity?: number
  className?: string
  style?: CSSProperties
  onIndexChange?: (index: number) => void
  ariaLabel?: string
}

// Independent draggable gallery with a moving glass curtain.
export default function LiquidDrag({
  items = [],
  initialIndex = 0,
  duration = 0.85,
  distortion = 1,
  dispersion = 1,
  shine = 1,
  showArrows = true,
  rotateImages = false,
  loop = true,
  draggable = true,
  keyboard = true,
  dragSensitivity = 1,
  className,
  style,
  onIndexChange,
  ariaLabel = 'Image gallery',
}: Props) {
  const [index, setIndex] = useState(Math.max(0, Math.min(items.length - 1, initialIndex)))
  const [direction, setDirection] = useState(1)
  const [drag, setDrag] = useState(0)
  const origin = useRef<number | null>(null)
  const reduced = useReducedMotion()
  const item = items[index % Math.max(1, items.length)]
  if (!item)
    return (
      <div className="grid size-full place-items-center text-sm text-white/50">
        Add images to the gallery.
      </div>
    )
  function change(step: number) {
    const next = index + step
    if (!loop && (next < 0 || next >= items.length)) return
    const wrapped = (next + items.length) % items.length
    if (wrapped === index) return
    setDirection(step)
    setIndex(wrapped)
    onIndexChange?.(wrapped)
  }
  const transition = { duration: reduced ? 0 : duration, ease: [0.25, 0.8, 0.25, 1] as const }
  return (
    <div
      role="region"
      aria-label={ariaLabel}
      tabIndex={keyboard ? 0 : undefined}
      className={'relative isolate size-full overflow-hidden touch-pan-y ' + (className ?? '')}
      style={{ background: item.background ?? '#dacaca', ...style }}
      onKeyDown={(e) => {
        if (keyboard && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
          e.preventDefault()
          change(e.key === 'ArrowRight' ? 1 : -1)
        }
      }}
      onPointerDown={(e) => {
        if (!draggable || (e.target as HTMLElement).closest('button')) return
        origin.current = e.clientX
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => {
        if (origin.current !== null) setDrag((e.clientX - origin.current) * dragSensitivity)
      }}
      onPointerUp={() => {
        if (Math.abs(drag) > 40) change(drag < 0 ? 1 : -1)
        origin.current = null
        setDrag(0)
      }}
      onPointerCancel={() => {
        origin.current = null
        setDrag(0)
      }}
    >
      <AnimatePresence initial={false} mode="sync" custom={direction}>
        <motion.div
          key={index}
          custom={direction}
          variants={{
            enter: (d) => ({ x: d * 80, opacity: 0, filter: 'blur(' + distortion * 6 + 'px)' }),
            center: { x: 0, opacity: 1, filter: 'blur(0px)' },
            exit: (d) => ({ x: d * -80, opacity: 0, filter: 'blur(' + distortion * 8 + 'px)' }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={transition}
          className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center"
          style={{ color: item.color ?? '#26212a', background: item.background ?? '#dacaca' }}
        >
          <motion.div
            animate={{ x: drag * 0.2, rotate: rotateImages ? drag * 0.055 : 0 }}
            className="flex h-[65%] w-full items-center justify-center"
          >
            <img
              draggable={false}
              src={item.image}
              alt={item.alt ?? item.title}
              className="max-h-full max-w-[78%] object-contain"
              style={{ scale: item.imageScale ?? 1, filter: 'drop-shadow(0 12px 18px #0002)' }}
            />
          </motion.div>
          <h3 className="text-2xl font-bold sm:text-4xl">{item.title}</h3>
        </motion.div>
      </AnimatePresence>
      <motion.div
        key={'glass-' + index}
        aria-hidden
        initial={{ left: direction > 0 ? '100%' : '-35%', opacity: 0 }}
        animate={{ left: direction > 0 ? '-35%' : '100%', opacity: [0, 1, 0] }}
        transition={transition}
        className="pointer-events-none absolute inset-y-0 w-[35%]"
        style={{
          borderRadius: '35%',
          backdropFilter: 'blur(' + distortion * 6 + 'px)',
          background:
            'linear-gradient(90deg,transparent,rgba(255,255,255,' + shine * 0.23 + '),transparent)',
          boxShadow: '0 0 ' + dispersion * 24 + 'px #ffffff44',
        }}
      />
      {showArrows && (
        <div className="absolute inset-x-3 bottom-3 flex justify-between">
          <button
            type="button"
            aria-label="Previous image"
            onClick={() => change(-1)}
            disabled={!loop && index === 0}
            className="grid size-11 cursor-pointer place-items-center rounded-full bg-black/75 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current disabled:opacity-30"
          >
            ←
          </button>
          <button
            type="button"
            aria-label="Next image"
            onClick={() => change(1)}
            disabled={!loop && index === items.length - 1}
            className="grid size-11 cursor-pointer place-items-center rounded-full bg-black/75 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current disabled:opacity-30"
          >
            →
          </button>
        </div>
      )}
    </div>
  )
}
