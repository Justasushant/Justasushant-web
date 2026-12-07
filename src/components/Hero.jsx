import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import './Hero.css'

const gazeDirections = ['left', 'right', 'up', 'down', 'up-left', 'up-right']

function ActionIcon({ projects = false }) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {projects ? (
        <>
          <rect x="3" y="4" width="18" height="16" rx="3" />
          <path d="M3 9h18M8 9v11" />
        </>
      ) : (
        <>
          <path d="M9 3h6M10 3v6l-6 10a1.4 1.4 0 0 0 1.2 2h13.6a1.4 1.4 0 0 0 1.2-2L14 9V3M8 14h8" />
          <path d="m10 17 1 1m3-2 1 1" />
        </>
      )}
    </svg>
  )
}

export default function Hero() {
  const stage = useRef(null)
  const portrait = useRef(null)
  useEffect(() => {
    const node = stage.current
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const fine = matchMedia('(hover: hover) and (pointer: fine)')
    let frame = 0,
      disposed = false
    const ready = new Set()
    // Fetch extra portraits only for a device that can use the cursor interaction.
    if (fine.matches && !motion.matches)
      gazeDirections.forEach((direction) => {
        const image = new Image()
        image.src = `/images/gaze/${direction}.webp`
        image
          .decode()
          .then(() => {
            if (!disposed) ready.add(direction)
          })
          .catch(() => {})
      })
    const reset = () => {
      cancelAnimationFrame(frame)
      node.dataset.gaze = 'center'
      node.style.setProperty('--portrait-x', '0px')
      node.style.setProperty('--portrait-y', '0px')
    }
    const move = (event) => {
      if (motion.matches || !fine.matches || event.pointerType === 'touch')
        return
      const bounds = node.getBoundingClientRect()
      const face = portrait.current.getBoundingClientRect()
      // Position is measured from the eyes, rather than the center of the viewport.
      const dx = event.clientX - (face.left + face.width * 0.55)
      const dy = event.clientY - (face.top + face.height * 0.305)
      const nx = dx / (face.width * 0.4),
        ny = dy / (face.height * 0.32)
      let direction = 'center'
      if (Math.hypot(nx, ny) > 0.28) {
        if (ny < -0.45)
          direction = nx < -0.4 ? 'up-left' : nx > 0.4 ? 'up-right' : 'up'
        else if (ny > 0.65 && Math.abs(nx) < 0.85) direction = 'down'
        else direction = nx < 0 ? 'left' : 'right'
      }
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        node.dataset.gaze = ready.has(direction) ? direction : 'center'
        node.style.setProperty(
          '--portrait-x',
          `${((event.clientX - bounds.left - bounds.width / 2) / bounds.width) * 10}px`,
        )
        node.style.setProperty(
          '--portrait-y',
          `${((event.clientY - bounds.top - bounds.height / 2) / bounds.height) * 6}px`,
        )
      })
    }
    node.addEventListener('pointermove', move, { passive: true })
    node.addEventListener('pointerleave', reset)
    motion.addEventListener('change', reset)
    fine.addEventListener('change', reset)
    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      node.removeEventListener('pointermove', move)
      node.removeEventListener('pointerleave', reset)
      motion.removeEventListener('change', reset)
      fine.removeEventListener('change', reset)
    }
  }, [])

  return (
    <section
      id="top"
      ref={stage}
      data-gaze="center"
      className="portrait-hero"
      aria-label="Sushant Sharma, frontend developer"
    >
      <div className="portrait-hero__paper" aria-hidden="true" />
      <p className="portrait-hero__hello">Frontend Developer & UI Engineer</p>
      <h1 className="portrait-hero__name">
        SUSHANT<span className="sr-only"> Sharma</span>
      </h1>
      <div className="portrait-hero__portrait" ref={portrait}>
        <picture>
          <source
            media="(max-width: 640px)"
            srcSet="/images/sushant-avatar-mobile.webp"
          />
          <img
            className="portrait-hero__base"
            src="/images/sushant-avatar.webp"
            width="1100"
            height="1100"
            alt="Illustrated portrait of Sushant Sharma wearing clear glasses and a black shirt"
            fetchPriority="high"
            decoding="async"
          />
        </picture>
        {/* Mask to the eyes: generated art cannot shift the hair, face or body between states. */}
        {gazeDirections.map((direction) => (
          <picture
            key={direction}
            className={`portrait-hero__gaze portrait-hero__gaze--${direction}`}
            aria-hidden="true"
          >
            <source
              media="(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
              srcSet={`/images/gaze/${direction}.webp`}
            />
            <img
              src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs="
              alt=""
              width="1000"
              height="1000"
              decoding="async"
            />
          </picture>
        ))}
      </div>
      <div className="portrait-hero__actions" aria-label="Explore my work">
        <Link
          to="/lab"
          className="portrait-hero__action portrait-hero__action--lab"
        >
          <span className="portrait-hero__action-icon">
            <ActionIcon />
          </span>
          <span>Explore the Lab</span>
          <span className="portrait-hero__action-arrow" aria-hidden="true">
            ↗
          </span>
        </Link>
        <Link
          to="/open-source"
          className="portrait-hero__action portrait-hero__action--projects"
        >
          <span className="portrait-hero__action-icon">
            <ActionIcon projects />
          </span>
          <span>View Projects</span>
          <span className="portrait-hero__action-arrow" aria-hidden="true">
            ↗
          </span>
        </Link>
      </div>
      <span className="portrait-hero__hint" aria-hidden="true">
        A little curiosity goes a long way.
      </span>
    </section>
  )
}
