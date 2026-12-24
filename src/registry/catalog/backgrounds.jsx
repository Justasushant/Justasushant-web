import SpeedLines from '../components/speed-lines.tsx'
import DotGrid from '../components/dot-grid.tsx'
import Aurora from '../components/aurora.tsx'
import HoverGrid from '../components/hover-grid.tsx'
import FlowField from '../components/flow-field.tsx'
import StarfieldWarp from '../components/starfield-warp.tsx'
import GridBeams from '../components/grid-beams.tsx'
import FlickeringGrid from '../components/flickering-grid.tsx'
import GrainGradient from '../components/grain-gradient.tsx'
import Meteors from '../components/meteors.tsx'
import MatrixRain from '../components/matrix-rain.tsx'
import { bool, color, colors, jsx, num, select } from '../controls.js'
import { BgTitle, bgUsage, pascal } from './shared.jsx'

// `title` and `sub` are the demo's own words, `stage` the colour behind the effect
const background = (slug, name, Component, description, title, sub, controls, stage) => ({
  slug,
  name,
  stage,
  category: 'Backgrounds',
  fill: true,
  description,
  controls,
  demo: ({ props }) => (
    <>
      <Component {...props} />
      <BgTitle sub={sub}>{title}</BgTitle>
    </>
  ),
  usage: (p) => bgUsage(jsx(pascal(slug), p), stage),
})

export default [
  background(
    'dot-grid',
    'Dot Field',
    DotGrid,
    'A springy field of dots that scatters from your cursor. Click to send a shockwave.',
    'Poke it',
    'Move around, then click',
    {
      glowColor: color('Glow colour', '#f4b942'),
      gap: num('Gap (px)', 24, 10, 60),
      radius: num('Cursor radius (px)', 140, 40, 400, 10),
    },
    '#1f4f78',
  ),
  background(
    'aurora',
    'Aurora',
    Aurora,
    'Rippling bands of light drifting across the sky, like the northern lights.',
    'Look north',
    null,
    {
      colors: colors('Colours', ['#1fa37a', '#7df0b0', '#2f8fa0', '#b6f5a3', '#3fd0a0']),
      speed: num('Seconds per drift', 60, 5, 180, 5),
      masked: bool('Fade into corner', true),
    },
    '#0b1719',
  ),
  background(
    'hover-grid',
    'Hover Grid',
    HoverGrid,
    'Grid cells light up under the cursor and leave a fading trail.',
    'Draw something',
    'Move your cursor across the squares',
    {
      color: color('Colour', '#f4b942'),
      cellSize: num('Cell size (px)', 44, 12, 120),
      trail: num('Trail length', 0.94, 0.8, 0.99, 0.01),
    },
    '#233b35',
  ),
  background(
    'flow-field',
    'Flow Field',
    FlowField,
    'Thousands of particles riding an invisible current. Your cursor makes a whirlpool.',
    'Stir it',
    null,
    {
      density: num('Quantity (per 100×100 px)', 110, 5, 300, 5),
      colors: colors('Colours', ['#ff7a2e', '#f4b942', '#f3ece1']),
      size: num('Line size (px)', 1.2, 0.3, 5, 0.1),
      speed: num('Speed', 1, 0.2, 5, 0.1),
      direction: select('Direction', 'flow', ['flow', 'random', 'spiral', 'up', 'down', 'left', 'right']),
      trail: num('Trail length', 0.92, 0.6, 0.99, 0.01),
    },
  ),
  background(
    'starfield-warp',
    'Starfield Warp',
    StarfieldWarp,
    'Fly through space. Hold the mouse down to jump to warp speed.',
    'Hold to jump',
    'Press anywhere and keep holding',
    {
      color: color('Star colour', '#fff6e0'),
      count: num('Stars', 500, 50, 2500, 50),
      speed: num('Cruise speed', 2, 0.2, 15, 0.1),
      warpSpeed: num('Warp speed', 45, 5, 120),
    },
    '#10131c',
  ),
  background(
    'grid-beams',
    'Grid Beams',
    GridBeams,
    'Light beams race along a grid. Moving the cursor fires more of them.',
    'Rush hour',
    'Move your cursor to send more',
    {
      beamColor: color('Beam colour', '#ffb27a'),
      cellSize: num('Cell size (px)', 56, 16, 140, 2),
      rate: num('Beams per second', 8, 0.5, 30, 0.5),
    },
    '#29233b',
  ),
  background(
    'flickering-grid',
    'Flickering Grid',
    FlickeringGrid,
    'A field of tiny squares twinkling at random.',
    'The city at night',
    null,
    {
      color: color('Colour', '#f4b942'),
      squareSize: num('Square size (px)', 6, 1, 16),
      gap: num('Gap (px)', 9, 1, 20),
      flickerChance: num('Flicker chance', 0.03, 0.01, 0.6, 0.01),
      maxOpacity: num('Max opacity', 0.7, 0.05, 1, 0.05),
    },
  ),
  background(
    'grain-gradient',
    'Grain Gradient',
    GrainGradient,
    'A still gradient glow in one colour with film grain on top. Choose the colour, the grain and how fast it shimmers.',
    'The warm side',
    null,
    {
      color: color('Glow colour', '#e8500e'),
      background: color('Background colour', '#140a05'),
      grain: num('Grain', 0.35, 0, 1, 0.05),
      speed: num('Grain speed (s per shimmer, 0 = still)', 1.2, 0, 4, 0.1),
    },
  ),
  background(
    'meteors',
    'Meteors',
    Meteors,
    'Shooting stars streaking diagonally across the night.',
    'Make a wish',
    null,
    {
      color: color('Colour', '#fff6e0'),
      count: num('Meteors', 18, 1, 100),
      length: num('Tail length (px)', 150, 20, 400, 10),
      angle: num('Direction (deg)', 145, 20, 160),
    },
    '#17213a',
  ),
  background(
    'matrix-rain',
    'Matrix Rain',
    MatrixRain,
    'Falling glyph columns. Works on top of any background colour.',
    'Wake up, Neo',
    null,
    {
      color: color('Colour', '#5fcf86'),
      fontSize: num('Font size (px)', 16, 6, 32),
      fps: num('Frames per second', 24, 4, 60),
    },
    '#0c130f',
  ),
  {
    ...background('speed-lines', 'Speed Lines', SpeedLines, 'Manga speed lines in tapered ink: focus lines rushing to a point, or motion streaks. They shimmer like hand inking.', '', '', {
      mode: select('Style', 'focus', ['focus', 'motion']),
      lines: num('Lines', 160, 30, 400, 10),
      focus: num('Calm area size', 0.3, 0.05, 0.7, 0.01),
      follow: bool('Follow the cursor', true),
      color: color('Ink colour', '#22211f'),
      background: color('Paper colour', '#f2efe6'),
    }),
    demo: ({ props }) => (
      <>
        <SpeedLines {...props} />
        <p className="pointer-events-none relative z-10 rounded-[50%] border-[3px] border-[#22211f] bg-[#f2efe6] px-8 py-5 text-2xl font-black uppercase text-[#22211f]">
          Here it comes!
        </p>
      </>
    ),
  },
]
