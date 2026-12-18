import ScrollDrum from '../components/scroll-drum.tsx'
import ClosingScene from '../components/closing-scene.tsx'
import { color, num, text } from '../controls.js'

// A page's worth of rows for the drum demo
const directions = [
  ['Diagonal *Switch*', 'A clipped edge reveals the next sheet'],
  ['Panel Switch', 'Five crops assemble into one surface'],
  ['Parallax *Scroll*', 'A restrained offset separates depth'],
  ['Horizontal Scroll', 'Vertical input moves a horizontal track'],
  ['Snap Scroll', 'Native scroll finds a stopping point'],
  ['Stack Scroll', 'Sheets arrive in reading order'],
  ['Book *Flip*', 'A fixed hinge carries the page'],
  ['Cube Rotate', 'Adjacent faces share an edge'],
  ['Circle Reveal', 'An aperture grows across the frame'],
  ['Split Reveal', 'Two halves expose the next surface'],
  ['Mosaic Switch', 'Aligned regions change in sequence'],
  ['Glitch Switch', 'A signal breaks, then resolves'],
  ['Swing Switch', 'The corner becomes a pivot'],
  ['Blur Switch', 'Focus changes during the swap'],
  ['Tear Switch', 'An irregular seam pulls apart'],
  ['Depth *Zoom*', 'The camera moves between planes'],
  ['Closing Scene', 'A closing line settles into view'],
].map(([name, caption]) => ({ name, caption }))

// Scenes are as tall as a few screens and pin their content while you scroll.
// In small cards they play by themselves; on their own page they follow the
// scroll of the preview, so scroll inside it to try them.
const scene = (slug, name, description, controls, render, usage) => ({
  slug,
  name,
  category: 'Scenes',
  fill: true,
  description,
  controls,
  demo: ({ preview, props }) =>
    preview ? (
      <div className="absolute inset-0">
        {render({ ...props, autoPlay: true })}
      </div>
    ) : (
      <div className="scroll-thin absolute inset-0 overflow-y-auto">
        {render(props)}
        <div className="grid h-40 place-items-center bg-[#140a05] font-mono text-xs text-[#fff6ef]/50">
          end of the scene
        </div>
      </div>
    ),
  usage,
})

export default [
  scene(
    'scroll-drum',
    'Scroll Drum',
    'An index of the Lab’s motion studies on a scroll-driven cylinder. The centre row stays readable as the list turns.',
    {
      eyebrow: text('Label', 'Motion index'),
      title1: text('Heading, line 1', 'A study in motion.'),
      title2: text('Heading, line 2', 'Find your transition.'),
      hold: num('Scroll distance (screens)', 2.8, 1, 6, 0.1),
      accent: color('Accent colour', '#e8500e'),
    },
    ({ title1, title2, ...rest }) => (
      <ScrollDrum
        lede="Seventeen transitions from this Lab. Scroll to inspect the index."
        {...rest}
        title={[title1, title2]}
        items={directions}
        dealt={0}
        closing=""
        buttonLabel=""
      />
    ),
    (p) => `<ScrollDrum
  eyebrow="${p.eyebrow}"
  title={['${p.title1}', '${p.title2}']}
  hold={${p.hold}}
  accent="${p.accent}"
  items={[
    { name: 'Type on its *own*', caption: 'Only words and colour' },
    { name: 'The calm grid', caption: 'Even tiles, edge to edge' },
    // ...one entry per row. *Stars* make a word italic.
  ]}
/>`,
  ),
  scene(
    'closing-scene',
    'Closing Scene',
    'A closing line on a pinned screen. Both lines fade in on orange, night slides down, the first line melts away and the second is lit from below like a sunrise.',
    {
      lead: text('First line', 'Made to be tried.'),
      emphasis: text('Second line', 'Ready to adapt.'),
      buttonLabel: text('Button', 'Explore the Lab'),
      hold: num('Scroll distance (screens)', 2.3, 1, 5, 0.1),
    },
    (p) => <ClosingScene {...p} buttonHref="/lab" />,
    (p) => `<ClosingScene
  lead="${p.lead}"
  emphasis="${p.emphasis}"
  buttonLabel="${p.buttonLabel}"
  buttonHref="/lab"
  hold={${p.hold}}
/>`,
  ),
]
