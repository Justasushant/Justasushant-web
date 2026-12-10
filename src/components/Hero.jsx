import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router'
import './Hero.css'

import { gazeDirections, gazeWeights } from './heroGaze.js'
import DizzyPortrait from './DizzyPortrait.jsx'
import ActivityStatus from './ActivityStatus.jsx'
import { createDizzyGesture } from './dizzyGesture.js'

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
  const [avatarReady, setAvatarReady] = useState(false)
  const [nameReady, setNameReady] = useState(false)
  const [portraitSettled, setPortraitSettled] = useState(false)
  const [dizzy, setDizzy] = useState(false)
  const hairId = `hair-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const hairScale = useRef(null)
  const hairNoise = useRef(null)
  const hairBase = useRef(null)
  const ruffle = useRef(null)
  const dizzyArtReady = useRef(false)
  const stage = useRef(null)
  const portrait = useRef(null)
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const skipEntrance = () => { if (motion.matches) { setNameReady(true); setPortraitSettled(true) } }
    skipEntrance()
    motion.addEventListener('change', skipEntrance)
    return () => motion.removeEventListener('change', skipEntrance)
  }, [])
  useEffect(() => {
    const image = hairBase.current
    if (image?.complete && image.naturalWidth) image.decode().catch(() => {}).then(() => setAvatarReady(true))
  }, [])
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let raf = 0
    const stop = () => {
      cancelAnimationFrame(raf)
      raf = 0
      hairScale.current?.setAttribute('scale', '0')
      if (hairBase.current) hairBase.current.style.filter = 'none'
      if (stage.current) stage.current.dataset.hairActive = 'false'
    }
    ruffle.current = () => {
      stop()
      if (motion.matches) return
      hairBase.current.style.filter = `url(#${hairId})`
      const start = performance.now()
      stage.current.dataset.hairActive = 'true'
      const wave = (now) => {
        const t = (now - start) / 1500
        if (t >= 1) {
          stop()
          return
        }
        const envelope = Math.sin(Math.PI * t) * Math.exp(-t * 0.9)
        hairScale.current?.setAttribute('scale', String(envelope * 20))
        hairNoise.current?.setAttribute(
          'baseFrequency',
          `${0.014 + Math.sin(t * 8) * 0.003} ${0.023 + Math.cos(t * 10) * 0.005}`,
        )
        raf = requestAnimationFrame(wave)
      }
      raf = requestAnimationFrame(wave)
    }
    motion.addEventListener('change', stop)
    return () => {
      stop()
      ruffle.current = null
      motion.removeEventListener('change', stop)
    }
  }, [hairId])
  useEffect(() => {
    const node = stage.current
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const fine = matchMedia('(hover: hover) and (pointer: fine)')
    const gesture = createDizzyGesture()
    let dizzyUntil = 0, cooldownUntil = 0, recoverTimer = 0
    const recover = () => {
      clearTimeout(recoverTimer)
      dizzyUntil = 0
      gesture.reset()
      setDizzy(false)
    }
    const layers = new Map(
      gazeDirections.map((name) => [
        name,
        node.querySelector(`[data-gaze-frame="${name}"]`),
      ]),
    )
    let frame = 0,
      disposed = false,
      previous = 0,
      loading = false
    const ready = new Set()
    const target = { x: 0, y: 0 },
      current = { x: 0, y: 0 }
    const paint = () => {
      const weights = gazeWeights(current.x, current.y)
      let centerWeight = weights.get('center') || 0
      for (const [name, weight] of weights)
        if (name !== 'center' && !ready.has(name)) centerWeight += weight
      let accumulated = centerWeight,
        nearest = 'center',
        largest = centerWeight
      for (const name of gazeDirections) {
        const weight = ready.has(name) ? weights.get(name) || 0 : 0
        // Normalized source-over alpha gives the intended image weights without a second pair of eyes.
        const alpha = weight > 0 ? weight / (accumulated + weight) : 0
        layers.get(name).style.setProperty('--gaze-opacity', String(alpha))
        accumulated += weight
        if (weight > largest) {
          largest = weight
          nearest = name
        }
      }
      node.dataset.gaze = nearest
      node.dataset.gazeBlend = [...weights]
        .filter(([, w]) => w > 0.001)
        .map(([n, w]) => `${n}:${w.toFixed(3)}`)
        .join(',')
    }
    const animate = (now) => {
      frame = 0
      const dt = previous ? Math.min(50, now - previous) : 16.7
      previous = now
      const follow = 1 - Math.exp(-dt / 70)
      current.x += (target.x - current.x) * follow
      current.y += (target.y - current.y) * follow
      const moving =
        Math.hypot(target.x - current.x, target.y - current.y) > 0.001
      if (!moving) {
        current.x = target.x
        current.y = target.y
        previous = 0
      }
      paint()
      node.dataset.gazeAnimating = String(moving)
      if (moving) frame = requestAnimationFrame(animate)
    }
    const wake = () => {
      if (!frame && !disposed) frame = requestAnimationFrame(animate)
    }
    const preload = () => {
      if (loading || !fine.matches || motion.matches) return
      loading = true
      gazeDirections.forEach((name) => {
        const image = new Image()
        image.src = `/images/gaze/${name}.webp`
        image
          .decode()
          .then(() => {
            if (disposed) return
            ready.add(name)
            node.dataset.gazeReady = String(ready.size)
            if (fine.matches && !motion.matches) wake()
          })
          .catch(() => {})
      })
    }
    const reset = () => {
      gesture.reset()
      cancelAnimationFrame(frame)
      frame = 0
      previous = 0
      target.x = target.y = current.x = current.y = 0
      paint()
      node.dataset.gazeAnimating = 'false'
      node.style.setProperty('--portrait-x', '0px')
      node.style.setProperty('--portrait-y', '0px')
    }
    const preferenceChange = () => {
      recover()
      reset()
      preload()
    }
    const move = (event) => {
      if (node.dataset.portraitSettled !== 'true') return
      if (motion.matches || !fine.matches || event.pointerType === 'touch')
        return
      const bounds = node.getBoundingClientRect()
      if (
        event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom
      ) {
        reset()
        return
      }
      const face = portrait.current.getBoundingClientRect()
      const now = performance.now()
      if (now < dizzyUntil) return
      target.x = Math.max(
        -1,
        Math.min(
          1,
          (event.clientX - face.left - face.width * 0.55) / (face.width * 0.42),
        ),
      )
      target.y = Math.max(
        -1,
        Math.min(
          1,
          (event.clientY - face.top - face.height * 0.305) /
            (face.height * 0.34),
        ),
      )
      if (Math.hypot(target.x, target.y) < 0.08) target.x = target.y = 0
      // Only agitation around the head counts. Far-away cursor motion remains ordinary gaze tracking.
      const orbitX = (event.clientX - face.left - face.width * .55) / face.width
      const orbitY = (event.clientY - face.top - face.height * .305) / face.height
      const nearHead = Math.hypot(orbitX / .85, orbitY / .65) < 1
      if (!nearHead) gesture.reset()
      else if (dizzyArtReady.current && now > cooldownUntil && gesture.sample(orbitX, orbitY, now)) {
        reset()
        dizzyUntil = now + 3600
        cooldownUntil = now + 7200
        setDizzy(true)
        recoverTimer = window.setTimeout(recover, 3600)
        return
      }
      node.style.setProperty(
        '--portrait-x',
        `${((event.clientX - bounds.left - bounds.width / 2) / bounds.width) * 10}px`,
      )
      node.style.setProperty(
        '--portrait-y',
        `${((event.clientY - bounds.top - bounds.height / 2) / bounds.height) * 6}px`,
      )
      wake()
    }
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', reset)
    motion.addEventListener('change', preferenceChange)
    fine.addEventListener('change', preferenceChange)
    preload()
    return () => {
      disposed = true
      clearTimeout(recoverTimer)
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', reset)
      motion.removeEventListener('change', preferenceChange)
      fine.removeEventListener('change', preferenceChange)
    }
  }, [])

  return (
    <section
      id="top"
      ref={stage}
      data-gaze="center"
      data-avatar-ready={avatarReady}
      data-name-ready={nameReady}
      data-portrait-enter={avatarReady && nameReady}
      data-portrait-settled={portraitSettled}
      data-dizzy={dizzy}
      data-gaze-frames="25"
      data-hair-active="false"
      data-gaze-animating="false"
      className="portrait-hero"
      aria-label="Sushant Sharma, frontend developer"
    >
      <svg
        aria-hidden="true"
        className="portrait-hero__filters"
        width="0"
        height="0"
      >
        <defs>
          <filter
            id={hairId}
            x="-3%"
            y="-3%"
            width="106%"
            height="106%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              ref={hairNoise}
              type="fractalNoise"
              baseFrequency=".014 .028"
              numOctaves="2"
              seed="8"
              result="noise"
            />
            <feImage
              href="/images/hair-wave-mask.svg"
              x="0"
              y="0"
              width="100%"
              height="100%"
              preserveAspectRatio="none"
              result="hairMask"
            />
            <feComposite
              in="noise"
              in2="hairMask"
              operator="in"
              result="localNoise"
            />
            <feFlood floodColor="#808080" result="neutral" />
            <feComposite
              in="localNoise"
              in2="neutral"
              operator="over"
              result="hairMap"
            />
            <feDisplacementMap
              ref={hairScale}
              in="SourceGraphic"
              in2="hairMap"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
              result="displaced"
            />
            <feComposite
              in="displaced"
              in2="hairMask"
              operator="in"
              result="warpedHair"
            />
            <feComposite
              in="SourceGraphic"
              in2="hairMask"
              operator="out"
              result="stillPortrait"
            />
            <feComposite
              in="warpedHair"
              in2="stillPortrait"
              operator="arithmetic"
              k1="0"
              k2="1"
              k3="1"
              k4="0"
            />
          </filter>
        </defs>
      </svg>
      <div className="portrait-hero__paper" aria-hidden="true" />
      <p className="portrait-hero__hello">Frontend Developer & UI Engineer</p>
      <div className="portrait-hero__activity"><ActivityStatus /></div>
      <h1 className="portrait-hero__name" aria-label="Sushant Sharma">
        <span aria-hidden="true">{[...'SUSHANT'].map((letter, index) => <span className="portrait-hero__letter" style={{ '--letter-delay': `${90 + index * 65}ms` }} onAnimationEnd={index === 6 ? event => { if (event.animationName === 'hero-name-letter') setNameReady(true) } : undefined} key={index}>{letter}</span>)}</span>
      </h1>
      <div className="portrait-hero__portrait" ref={portrait} onAnimationEnd={event => { if (event.target === event.currentTarget && event.animationName === 'hero-portrait-enter') setPortraitSettled(true) }}>
        <div className="portrait-hero__figure">
        <picture>
          <source
            media="(max-width: 640px)"
            srcSet="/images/sushant-avatar-mobile.webp"
          />
          <img
            className="portrait-hero__base"
            ref={hairBase}
            src="/images/sushant-avatar.webp"
            width="1100"
            height="1100"
            alt="Illustrated portrait of Sushant Sharma wearing clear glasses and a black shirt"
            fetchPriority="high"
            decoding="async"
            onLoad={() => setAvatarReady(true)}
          />
        </picture>
        <button
          type="button"
          className="portrait-hero__hair-hit"
          aria-label="Ruffle my hair"
          title="Give my hair a little ruffle"
          onClick={() => ruffle.current?.()}
        >
          <span className="portrait-hero__hair-label">ruffle my hair</span>
        </button>
        {/* Mask to the eyes: generated art cannot shift the hair, face or body between states. */}
        {gazeDirections.map((direction) => (
          <picture
            key={direction}
            className="portrait-hero__gaze"
            data-gaze-frame={direction}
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
        <img className="portrait-hero__dizzy-face" src="/images/sushant-dizzy-spirals-v2.webp" width="1100" height="1100" alt="" aria-hidden="true" decoding="async" onLoad={() => { dizzyArtReady.current = true }} />
        <DizzyPortrait />
        </div>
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
