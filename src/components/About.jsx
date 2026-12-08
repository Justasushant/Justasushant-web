import Reveal from './Reveal.jsx'
import Section from './Section.jsx'
import ConeizLogo from './ConeizLogo.jsx'
import { site } from '../data/site.js'
import GamesGallery from './GamesGallery.jsx'

export default function About() {
  return (
    <Section id="about" label="About" title="A little about me.">
      <div className="grid gap-12 md:grid-cols-5">
        <Reveal className="space-y-5 md:col-span-3">
          {site.about.map((paragraph) => (
            <p key={paragraph} className="max-w-prose text-lg leading-relaxed text-zinc-300">
              {paragraph}
            </p>
          ))}
          <a href={site.companyUrl} target="_blank" rel="noreferrer" className="panel !mt-10 flex items-center gap-4 p-5 transition-transform hover:-translate-y-0.5">
            <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#f3eee7] p-2">
              <ConeizLogo className="size-full" />
            </span>
            <span>
              <span className="block font-semibold">{site.company}</span>
              <span className="block text-sm text-zinc-400">{site.companyBlurb}</span>
            </span>
          </a>
          <GamesGallery />
        </Reveal>
        <Reveal delay={100} className="space-y-9 md:col-span-2">
          <div>
            <h3 className="text-base">Education</h3>
            <p className="mt-3 text-xl tracking-tight">{site.education.degree}</p>
            <p className="mt-1 text-zinc-400">{site.education.institution}</p>
            <p className="mt-2 text-sm text-accent">{site.education.status}</p>
          </div>
          <div>
            <h3 className="text-base">Outside work</h3>
            <p className="mt-3 leading-relaxed text-zinc-400">I listen to music, play badminton, and spend a fair amount of time playing video games. I’ve watched over 70 anime, too.</p>
          </div>
          <div>
            <h3 className="text-base">Skills & tools</h3>
            <p className="mt-3 flex flex-wrap gap-2">
              {site.stack.map((tool) => (
                <span key={tool} className="rounded-full bg-[#fff] px-3 py-1 text-sm shadow-[0_0_0_1px_rgba(20,10,5,0.07)]">
                  {tool}
                </span>
              ))}
            </p>
          </div>
        </Reveal>
      </div>
    </Section>
  )
}
