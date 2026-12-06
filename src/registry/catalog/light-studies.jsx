import Heatwave from '../components/heatwave.tsx'
import LineSpiral from '../components/line-spiral.tsx'
import StippleGradient from '../components/stipple-gradient.tsx'
import DitherWave from '../components/dither-wave.tsx'
import { color, num, jsx } from '../controls.js'
import { bgUsage } from './shared.jsx'
export default [
  {
    slug: 'line-spiral',
    name: 'Line Spiral',
    category: 'Backgrounds',
    fill: true,
    description:
      'Fine filaments wind into depth. Move to shift the vanishing point; press to send a light ring.',
    controls: {
      color: color('Light colour', '#ff783d'),
      speed: num('Speed (0 = still)', 1, 0, 3, 0.1),
    },
    demo: ({ props }) => <LineSpiral {...props} />,
    usage: (p) => bgUsage(jsx('LineSpiral', p)),
  },
  {
    slug: 'heatwave',
    name: 'Heatwave',
    category: 'Backgrounds',
    fill: true,
    description:
      'Copper arcs rise from a low horizon. Move to shift the source; press to send a heat pulse.',
    controls: {
      color: color('Light colour', '#ff783d'),
      speed: num('Speed (0 = still)', 1, 0, 3, 0.1),
    },
    demo: ({ props }) => <Heatwave {...props} />,
    usage: (p) => bgUsage(jsx('Heatwave', p)),
  },
  {
    slug: 'stipple-gradient',
    name: 'Stipple Gradient',
    category: 'Backgrounds',
    fill: true,
    description:
      'A folding field of fine ink dots with a stable noise pattern.',
    controls: {
      color: color('Light colour', '#ff783d'),
      speed: num('Speed (0 = still)', 1, 0, 3, 0.1),
    },
    demo: ({ props }) => <StippleGradient {...props} />,
    usage: (p) => bgUsage(jsx('StippleGradient', p)),
  },
  {
    slug: 'dither-wave',
    name: 'Dither Wave',
    category: 'Backgrounds',
    fill: true,
    description: 'Ordered pixels trace a rolling wave across a dark field.',
    controls: {
      color: color('Light colour', '#ff783d'),
      speed: num('Speed (0 = still)', 1, 0, 3, 0.1),
    },
    demo: ({ props }) => <DitherWave {...props} />,
    usage: (p) => bgUsage(jsx('DitherWave', p)),
  },
]
