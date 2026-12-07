import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { site } from '../data/site.js'
import './Hero.css'

const shortcuts = [
  {
    label: 'About me',
    href: '#about',
    position: 'about',
    note: 'a little introduction',
  },
  {
    label: 'The Lab',
    href: '/lab',
    position: 'lab',
    note: 'things I make & break',
  },
  {
    label: 'My work',
    href: '#lab',
    position: 'work',
    note: 'experiments in the wild',
  },
  {
    label: 'Say hello',
    href: '#contact',
    position: 'contact',
    note: 'let’s make something',
  },
]

function SketchArrow({ flip = false }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 150 65"
      className={`portrait-hero__arrow ${flip ? 'portrait-hero__arrow--flip' : ''}`}
      fill="none"
    >
      <path
        d="M5 12C42 5 57 62 129 39M114 29L132 39L119 52"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function Hero() {
  const stage = useRef(null)
  useEffect(() => {
    const node = stage.current
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const fine = matchMedia('(pointer: fine)')
    let frame = 0
    const reset = () => {
      cancelAnimationFrame(frame)
      node.style.setProperty('--portrait-x', '0px')
      node.style.setProperty('--portrait-y', '0px')
    }
    const move = (event) => {
      if (motion.matches || !fine.matches) return
      const box = node.getBoundingClientRect()
      const x = (event.clientX - box.left) / box.width - 0.5
      const y = (event.clientY - box.top) / box.height - 0.5
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        node.style.setProperty('--portrait-x', `${x * 12}px`)
        node.style.setProperty('--portrait-y', `${y * 8}px`)
      })
    }
    node.addEventListener('pointermove', move, { passive: true })
    node.addEventListener('pointerleave', reset)
    motion.addEventListener('change', reset)
    return () => {
      cancelAnimationFrame(frame)
      node.removeEventListener('pointermove', move)
      node.removeEventListener('pointerleave', reset)
      motion.removeEventListener('change', reset)
    }
  }, [])

  return (
    <section
      id="top"
      ref={stage}
      className="portrait-hero"
      aria-label="Sushant Sharma, frontend developer"
    >
      <div className="portrait-hero__paper" aria-hidden="true" />
      <p className="portrait-hero__hello">A developer with a curious streak.</p>
      <h1 className="portrait-hero__name">
        SUSHANT<span className="sr-only"> Sharma</span>
      </h1>
      <span className="portrait-hero__surname" aria-hidden="true">
        Sharma.
      </span>
      <div className="portrait-hero__portrait">
        <picture>
          <source
            media="(max-width: 640px)"
            srcSet="/images/sushant-avatar-mobile.webp"
          />
          <img
            src="/images/sushant-avatar.webp"
            width="1100"
            height="1100"
            alt="Illustrated portrait of Sushant Sharma wearing clear glasses and a black shirt"
            fetchPriority="high"
            decoding="async"
          />
        </picture>
      </div>
      <nav
        className="portrait-hero__shortcuts"
        aria-label="Explore my portfolio"
      >
        {shortcuts.map(({ label, href, position, note }) => (
          <Link
            key={position}
            to={href}
            className={`portrait-hero__link portrait-hero__link--${position}`}
          >
            <span className="portrait-hero__link-label">
              {label}
              <span className="portrait-hero__link-mark" aria-hidden="true">
                ↗
              </span>
            </span>
            <span className="portrait-hero__link-note">{note}</span>
            <SketchArrow flip={position === 'lab' || position === 'contact'} />
          </Link>
        ))}
      </nav>
      <p className="portrait-hero__intro">
        Frontend developer. <br />
        UI engineer. <br />
        <span>Always tinkering.</span>
      </p>
      <a
        className="portrait-hero__company"
        href={site.companyUrl}
        target="_blank"
        rel="noreferrer"
      >
        Co-founder at <strong>CONEIZ</strong>
        <span aria-hidden="true"> ↗</span>
      </a>
      <div className="portrait-hero__footnote">
        <span>Built with a little character.</span>
        <a href="#lab">
          Scroll to explore <span aria-hidden="true">↓</span>
        </a>
      </div>
    </section>
  )
}
