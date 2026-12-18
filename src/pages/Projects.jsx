import { useSearchParams } from 'react-router'
import Nav from '../components/Nav.jsx'
import Footer from '../components/Footer.jsx'
import OssTerminal from '../components/OssTerminal.jsx'
import { ossProjects } from '../data/opensource.js'
import GlitchText from '../registry/components/glitch-text.tsx'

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

function FeaturedProject({ project }) {
  return (
    <article className="panel grid overflow-hidden lg:grid-cols-2">
      <div className="relative grid place-items-center overflow-hidden bg-[#592511] p-5 sm:p-10" style={{backgroundImage:'radial-gradient(ellipse at 25% 15%, #dc8a47, #8e3519 55%, #351710)'}}>
        <div role="img" aria-label={`${project.title} side panel in dark and light mode`} className="relative flex w-full max-w-xl items-center justify-center gap-[6%] py-[5%]">
          <div className="w-[39%] rounded-[9%/4%] shadow-[0_20px_45px_#25100480]" style={{aspectRatio:'368 / 780',backgroundImage:`url(${project.cover})`,backgroundSize:'326.087% 115.385%',backgroundPosition:'24.279% 33.333%'}} />
          <div className="mt-[10%] w-[39%] rounded-[9%/4%] shadow-[0_20px_45px_#25100480]" style={{aspectRatio:'368 / 780',backgroundImage:`url(${project.cover})`,backgroundSize:'326.087% 115.385%',backgroundPosition:'75.721% 66.667%'}} />
        </div>
      </div>
      <div className="flex flex-col justify-center gap-5 p-6 sm:p-10">
        <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">
          <span className="text-accent">● Live</span> · {project.year}
        </p>
        <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">{project.title}</h2>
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
  return (
    <>
      <Nav />
      <ModeToggle mode={mode} onChange={setMode} />
      <main className="relative overflow-hidden">
        <div aria-hidden className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 70% 55% at 100% 0%, rgba(223,135,78,0.12), transparent 75%)' }} />

        <section className="relative mx-auto px-4 pb-24 pt-32 sm:px-6 lg:px-10 2xl:px-16 sm:pt-40">
          <h1 className="text-[clamp(3rem,10vw,8rem)] leading-[0.92] tracking-[-0.045em]">
            Projects.
          </h1>

          <button
            onClick={() => setMode('terminal')}
            className="mt-5 font-mono text-sm text-zinc-500 transition-colors hover:text-accent"
          >
            Open terminal and try <span className="text-accent">ls</span> →
          </button>

          <div className="mt-10 flex flex-col gap-5">
            {ossProjects.filter((p) => p.cover).map((p) => (
              <FeaturedProject key={p.name} project={p} />
            ))}

          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
