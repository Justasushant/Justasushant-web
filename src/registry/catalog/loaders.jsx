import MangaLoader from '../components/manga-loader.tsx'
import DotsLoader from '../components/dots-loader.tsx'
import BarsLoader from '../components/bars-loader.tsx'
import RingLoader from '../components/ring-loader.tsx'
import OrbitLoader from '../components/orbit-loader.tsx'
import PulseLoader from '../components/pulse-loader.tsx'
import GridLoader from '../components/grid-loader.tsx'
import InfinityLoader from '../components/infinity-loader.tsx'
import TextLoader from '../components/text-loader.tsx'
import CubeLoader from '../components/cube-loader.tsx'
import MorphLoader from '../components/morph-loader.tsx'
import { color, colors, jsx, num, text } from '../controls.js'
import { pascal } from './shared.jsx'

// `tint` is the loader's colour, `stage` the colour behind it
const loader = (slug, name, Component, description, controls, tint, stage) => ({
  slug,
  stage,
  name,
  category: 'Loaders',
  description,
  controls: { color: color('Colour', tint), ...controls },
  demo: ({ props }) => <Component {...props} />,
  usage: (p) => jsx(pascal(slug), p),
})

const size = (value, min, max) => num('Size (px)', value, min, max)

export default [
  loader('dots-loader', 'Dots Loader', DotsLoader, 'Three balls bouncing in turn, squashing as they land, with shadows on the floor.', {
    size: size(20, 4, 40),
  }, '#e8500e', '#f3ece1'),
  loader('bars-loader', 'Bars Loader', BarsLoader, 'An equaliser of bars pulsing in a wave.', {
    bars: num('Bars', 5, 2, 14),
    size: num('Height (px)', 48, 12, 120),
  }, '#1a0e08', '#e8500e'),
  loader('ring-loader', 'Ring Loader', RingLoader, 'A spinner whose arc stretches and shrinks as it turns, in the style of Material Design.', {
    size: size(72, 16, 160),
    thickness: num('Thickness (px)', 7, 1, 20),
  }, '#ff7a2e', '#17110d'),
  loader('orbit-loader', 'Orbit Loader', OrbitLoader, 'An atom: three tilted orbits with electrons racing around a pulsing core.', {
    size: size(112, 24, 180),
  }, '#f4b942', '#29233b'),
  loader('pulse-loader', 'Pulse Loader', PulseLoader, 'A heartbeat line tracing across a monitor.', {
    size: num('Width (px)', 200, 48, 320),
  }, '#a9dcb8', '#233b35'),
  loader('grid-loader', 'Grid Loader', GridLoader, 'A 3×3 grid of squares shrinking in a diagonal wave.', {
    size: size(20, 4, 32),
  }, '#1a0e08', '#f4b942'),
  loader('infinity-loader', 'Infinity Loader', InfinityLoader, 'A comet with a fading tail racing around a figure eight.', {
    size: size(160, 32, 280),
  }, '#f3ece1', '#1f5f8b'),
  loader('text-loader', 'Text Loader', TextLoader, 'Letters lighting up one by one.', {
    text: text('Text', 'Loading'),
  }, '#1a0e08', '#dbe7e6'),
  loader('cube-loader', 'Cube Loader', CubeLoader, 'A shaded 3D cube that hops and turns, with its shadow on the floor.', {
    size: size(56, 16, 120),
  }, '#e8500e', '#efe6d8'),
  {
    ...loader('morph-loader', 'Morph Loader', MorphLoader, 'Gooey drops that melt into each other and pull apart.', {}, '', '#17110d'),
    controls: {
      colors: colors('Colours', ['#ff7a2e', '#f4b942']),
      size: size(72, 16, 160),
    },
  },
  {
    slug: 'manga-loader',
    name: 'Manga Loader',
    category: 'Loaders',
    fill: true,
    description: 'A loading manga page: panels ink themselves in one at a time, the last one shouts "!", then the page wipes clean.',
    controls: {
      label: text('Label', 'Loading'),
      size: num('Width (px)', 120, 60, 260),
      speed: num('Seconds per page', 2.4, 1, 6, 0.1),
    },
    demo: ({ props }) => (
      <div className="grid size-full place-items-center bg-[#f2efe6]">
        <MangaLoader {...props} />
      </div>
    ),
    usage: (p) => jsx('MangaLoader', p),
  },
]
