// Small helpers shared by the Lab demos (not part of any component's source)
import { indent, jsx } from '../controls.js'

// slug -> PascalCase component name, e.g. "shimmer-button" -> "ShimmerButton"
export const pascal = (slug) => slug.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase())

// A JSX tag where the `children` prop becomes the tag's content
export const tag = (name, { children, ...props }) => jsx(name, props, children)

export const BgTitle = ({ children, sub }) => (
  <div className="pointer-events-none relative z-10 px-6 text-center">
    <p className="text-[clamp(1.75rem,11cqw,4.5rem)] font-semibold leading-[1.05] tracking-tight text-white">{children}</p>
    {sub && <p className="mt-3 text-sm text-white/85 @md:text-lg">{sub}</p>}
  </div>
)

export const bgUsage = (element, stage = '#17110d') => `<div className="relative h-96 overflow-hidden rounded-2xl bg-[${stage}]">
${indent(element, 2)}
  <h1 className="relative z-10 text-5xl text-white">Your content</h1>
</div>`

const pageSections = `<section className="grid h-full place-items-center bg-[#f8f4ee] text-[#1a0e08] text-6xl font-semibold">PAGE 1</section>
<section className="grid h-full place-items-center bg-[#e8500e] text-[#1a0e08] text-6xl font-semibold">PAGE 2</section>
<section className="grid h-full place-items-center bg-[#233b35] text-[#f8f4ee] text-6xl font-semibold">PAGE 3</section>
<section className="grid h-full place-items-center bg-[#29233b] text-[#f8f4ee] text-6xl font-semibold">PAGE 4</section>`

export const pagesUsage = (name, props) => `<div className="h-screen">
${indent(jsx(name, props, pageSections), 2)}
</div>`
