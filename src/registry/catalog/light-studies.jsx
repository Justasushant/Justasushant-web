import Heatwave from '../components/heatwave.tsx'
import LineSpiral from '../components/line-spiral.tsx'
import StippleGradient from '../components/stipple-gradient.tsx'
import DitherWave from '../components/dither-wave.tsx'
import { bool, color, colors, num, select, jsx } from '../controls.js'
import { bgUsage } from './shared.jsx'
export default [
  {
    slug: 'line-spiral',
    name: 'Line Spiral',
    category: 'Backgrounds',
    fill: true,
    sourceUrl: 'https://reactbits.dev/backgrounds/line-spiral',
    description:
      'The original WebGL spiral, with layered filaments, bloom and click bursts. Adapted from React Bits.',
    controls: {
      colors: colors('Colours', ['#fff1db', '#ff9a52', '#b83e1a']),
      lines: num('Lines', 5, 2, 12),
      layers: num('Layers', 3, 1, 4),
      twist: num('Twist', 1, 0.1, 3, 0.1),
      speed: num('Speed', 0.7, -3, 3, 0.1),
      spin: num('Spin', 0.2, -1, 1, 0.05),
      glow: num('Glow', 1, 0, 3, 0.1),
      grain: num('Grain', 0.08, 0, 1, 0.05),
      paused: bool('Pause', false),
      intro: bool('Intro', true),
      mouseInteraction: bool('Pointer interaction', true),
      clickBurst: bool('Click burst', true),
      dpr: num('Pixel ratio cap', 1.25, 0.5, 2, 0.25),
    },
    demo: ({ props }) => <LineSpiral {...props} />,
    usage: (p) => bgUsage(jsx('LineSpiral', p)),
  },
  {
    slug: 'heatwave',
    name: 'Heatwave',
    category: 'Backgrounds',
    fill: true,
    sourceUrl: 'https://reactbits.dev/backgrounds/heatwave',
    description:
      'The original WebGL heat arcs, with a colour ramp, cursor distortion and click waves. Adapted from React Bits.',
    controls: {
      colors: colors('Colours', ['#713515', '#c65828', '#f3a85b', '#ffe2ad']),
      source: select('Source', 'bottom', [
        'bottom',
        'top',
        'left',
        'right',
        'center',
      ]),
      backgroundColor: color('Background', '#100e0c'),
      spacing: num('Arc spacing', 1, 0.2, 4, 0.1),
      spread: num('Arc spread', 1, 0.1, 4, 0.1),
      heat: num('Heat', 1, 0.1, 3, 0.1),
      shimmer: num('Shimmer', 0.15, 0, 2, 0.05),
      speed: num('Speed', 0.7, -3, 3, 0.1),
      grain: num('Grain', 0.12, 0, 1, 0.05),
      paused: bool('Pause', false),
      intro: bool('Intro', true),
      mouseInteraction: bool('Pointer interaction', true),
      clickWave: bool('Click wave', true),
      dpr: num('Pixel ratio cap', 1.25, 0.5, 2, 0.25),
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
