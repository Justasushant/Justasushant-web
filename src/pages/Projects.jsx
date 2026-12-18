import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import Nav from '../components/Nav.jsx'
import Footer from '../components/Footer.jsx'
import OssTerminal from '../components/OssTerminal.jsx'
import { site } from '../data/site.js'
import { excuses, ossProjects, ossTerminalLines } from '../data/opensource.js'
import { components } from '../registry/index.jsx'
import GlitchText from '../registry/components/glitch-text.tsx'
import NumberTicker from '../registry/components/number-ticker.tsx'
import TerminalLoop from '../registry/components/terminal-loop.tsx'
import ExcuseGenerator from '../components/ExcuseGenerator.jsx'

function ModeToggle({ mode, onChange }) {
  const option = (value, label, icon) => (
    <button
      onClick={() => onChange(value)}
      aria-pressed={mode === value}
      className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
        mode === value ? 'bg-white text-zinc-950' : 'text-zinc-400 hover:text-white'
      }`}
    >
      <span aria-hidden className="font-mono">
        {icon}
      </span>
      {label}
    </button>
  )
  return (
    <div className="fixed right-3 top-[80px] z-[42] flex rounded-full border border-white/15 bg-zinc-950/90 p-0.5 shadow-xl backdrop-blur sm:right-5">
      {option('ui', 'UI', '◧')}
      {option('terminal', 'Terminal', '>_')}
    </div>
  )
}

function ProgressCard() {
  const [progress, setProgress] = useState(97.1)

  // Creeps towards 100% forever, but never gets there
  useEffect(() => {
    const id = setInterval(() => setProgress((p) => p + (99.99 - p) * 0.08), 700)
    return () => clearInterval(id)
  }, [])

  const stats = [
    { value: 12, label: 'repos planned' },
    { value: ossProjects.filter((p) => p.github).length, label: 'repos shipped' },
    { value: 1337, label: 'cups of chai' },
    { value: components.length, label: 'components polished instead' },
  ]

  return (
    <div className="panel p-6">
      <div className="flex items-baseline justify-between">
        <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">
          Progress on the rest
        </p>
        <p className="font-mono text-sm tabular-nums text-accent">{progress.toFixed(2)}%</p>
      </div>
      <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/5">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#ffb27a] to-[#e8500e] transition-[width] duration-700"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-zinc-500">
        Estimated completion: right after one more component.
      </p>
      <dl className="mt-8 grid grid-cols-2 gap-5">
        {stats.map((s) => (
          <div key={s.label}>
            <dd className="text-3xl font-semibold tracking-tight text-white">
              <NumberTicker value={s.value} duration={1800} />
            </dd>
            <dt className="mt-1 text-xs text-zinc-500">{s.label}</dt>
          </div>
        ))}
      </dl>
    </div>
  )
}

function FeaturedProject({ project }) {
  return (
    <article className="panel grid overflow-hidden lg:grid-cols-2">
      {/* The backdrop matches the cover, so it has no bands when the text column is taller */}
      <div className="flex items-center bg-linear-to-br from-[#efedf3] to-[#d5cde1]">
        <img
          src={project.cover}
          alt={`${project.title} side panel in dark and light mode`}
          width="1200"
          height="900"
          className="h-auto w-full"
        />
      </div>
      <div className="flex flex-col justify-center gap-5 p-6 sm:p-10">
        <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">
          <span className="text-accent">● Live</span> · {project.year}
        </p>
        <h2 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">{project.title}</h2>
        <p className="text-lg leading-relaxed text-zinc-300">{project.description}</p>
        <p className="leading-relaxed text-zinc-500">{project.about}</p>
        <ul className="flex flex-wrap gap-2">
          {project.stack.map((s) => (
            <li key={s} className="rounded-full border border-white/10 px-3 py-1 font-mono text-xs text-zinc-400">
              {s}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-3">
          <a href={project.download} target="_blank" rel="noreferrer" className="ink-btn">
            Download
          </a>
          <a href={project.github} target="_blank" rel="noreferrer" className="ink-btn ghost">
            GitHub
          </a>
        </div>
      </div>
    </article>
  )
}

export default function Projects() {
  // ?mode=terminal turns the whole page into a terminal, so it can be shared as a link
  const [params, setParams] = useSearchParams()
  const mode = params.get('mode') === 'terminal' ? 'terminal' : 'ui'
  const setMode = (next) =>
    setParams(next === 'terminal' ? { mode: 'terminal' } : {}, { replace: true })

  if (mode === 'terminal') {
    return (
      <>
        <Nav />
        <ModeToggle mode={mode} onChange={setMode} />
        <OssTerminal onExit={() => setMode('ui')} />
      </>
    )
  }

  return <ProjectsUI mode={mode} setMode={setMode} />
}

function ProjectsUI({ mode, setMode }) {
  const navigate = useNavigate()
  return (
    <>
      <Nav />
      <ModeToggle mode={mode} onChange={setMode} />
      <main className="relative overflow-hidden">
        <div aria-hidden className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 60% 40% at 85% 0%, rgba(255,122,46,0.22), transparent 70%)' }} />

        <section className="relative mx-auto px-4 pb-24 pt-32 sm:px-6 lg:px-10 2xl:px-16 sm:pt-40">
          <h1 className="text-[clamp(3rem,10vw,8rem)] leading-[0.92] tracking-[-0.045em]">
            <GlitchText text="PROJECTS." speed={3} />
          </h1>
          <p className="mt-6 max-w-2xl text-xl leading-relaxed text-zinc-300 sm:text-2xl">
            Things I’ve built.{' '}
            <span className="text-zinc-500">One just shipped, and the rest are still being remixed.</span>
          </p>
          <button
            onClick={() => setMode('terminal')}
            className="mt-5 font-mono text-sm text-zinc-500 transition-colors hover:text-accent"
          >
            psst: prefer a terminal? switch modes and try <span className="text-accent">ls</span> →
          </button>

          <div className="mt-14 flex flex-col gap-5">
            {ossProjects.filter((p) => p.cover).map((p) => (
              <FeaturedProject key={p.name} project={p} />
            ))}
            <div className="grid gap-5 sm:grid-cols-2">
              {ossProjects.filter((p) => p.link).map((p) => (
                <Link key={p.name} to={p.link} className="panel block p-6">
                  <p className="font-mono text-xs uppercase tracking-widest text-accent">● Live</p>
                  <p className="mt-2 text-2xl font-semibold tracking-tight text-white">{p.name}/</p>
                  <p className="mt-1 text-zinc-400">{p.description}</p>
                </Link>
              ))}
            </div>
          </div>

          <h2 className="mt-20 text-3xl font-semibold tracking-tight text-white">Still in the oven</h2>

          <div className="mt-6 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
            <TerminalLoop
              lines={ossTerminalLines}
              title="~/sushant/projects"
              accent="#e8500e"
              className="max-w-none"
            />
            <ProgressCard />
          </div>

          <div className="mt-5">
            <ExcuseGenerator
              excuses={excuses}
              label="Official excuse of the moment"
              buttonLabel="Give me another excuse"
            />
          </div>

          <div className="mt-16 flex flex-col items-start gap-6 border-t border-white/10 pt-10 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-2xl font-semibold tracking-tight">Meanwhile…</p>
              <p className="mt-1 text-zinc-400">
                Everything in the Lab is already free to copy. That’s basically open source, right?
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button onClick={() => navigate('/lab')} className="ink-btn">
                Steal from the Lab
              </button>
              <a
                href={`mailto:${site.email}?subject=${encodeURIComponent('Where are the other projects, Sushant?')}`}
                className="ink-btn ghost"
              >
                Bug me about it
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
