import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { site } from '../data/site.js'
import './Hero.css'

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
      <p className="portrait-hero__hello">Frontend Developer & UI Engineer</p>
      <h1 className="portrait-hero__name">
        SUSHANT<span className="sr-only"> Sharma</span>
      </h1>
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
      <div className="portrait-hero__caption">
        <div>
          <p className="portrait-hero__caption-title">
            Interfaces, with character.
          </p>
          <p className="portrait-hero__caption-note">
            I’m Sushant Sharma. Frontend developer and co-founder at{' '}
            <a href={site.companyUrl} target="_blank" rel="noreferrer">
              CONEIZ ↗
            </a>
          </p>
        </div>
        <Link to="/lab" className="portrait-hero__cta">
          Explore the Lab <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </section>
  )
}
