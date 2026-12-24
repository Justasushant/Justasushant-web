import { useEffect, useRef, useState } from 'react'
import { defaultsOf } from '../registry/controls.js'

// Dark text on a light stage, cream on a dark one
const inkFor = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  return r * 0.299 + g * 0.587 + b * 0.114 > 140 ? '#1a0e08' : '#f3ece1'
}

// The stage every Lab component is shown on. An item can set its own colour
// with `stage`; the rest sit on the site's dark ink.
// `preview` is true in small cards, where some demos switch to a lighter mode.
// `props` are the live values from the Customize panel (defaults when omitted).
// The stage is a container, so demos size their text with `@md:` and `cqw` and
// fit a small card as well as the full page. Tall demos can also set `cardScale`
// to be drawn smaller in cards.
export function Stage({ item, preview = false, props, className = '' }) {
  const Demo = item.demo
  const values = props ?? defaultsOf(item.controls)
  const background = item.stage ?? '#17110d'
  const scale = (preview && item.cardScale) || 1
  return (
    <div
      className={`ink-stage relative size-full overflow-hidden ${className}`}
      style={{ background, color: inkFor(background) }}
    >
      <div
        className="@container absolute left-0 top-0 flex origin-top-left items-center justify-center"
        style={{
          width: `${100 / scale}%`,
          height: `${100 / scale}%`,
          transform: scale === 1 ? undefined : `scale(${scale})`,
        }}
      >
        <Demo preview={preview} props={values} />
      </div>
    </div>
  )
}

// Only mounts its children while near the viewport, so dozens of live
// previews (some with canvas animations) don't all run at once.
export function LazyMount({ children, className = '' }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      rootMargin: '200px',
    })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className={className}>
      {visible ? children : null}
    </div>
  )
}
