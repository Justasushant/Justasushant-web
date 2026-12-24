import Heatwave from '../components/heatwave.tsx'
import LineSpiral from '../components/line-spiral.tsx'
import SilkRidges from '../components/silk-ridges.tsx'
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
    description:
      'Streaks of light run along spiral lines into a dark centre. They brighten near the cursor and a click sends a wave of light out.',
    controls: {
      colors: colors('Colours', ['#ff7a2e', '#f4b942', '#ffd9b0', '#d9485f']),
      backgroundColor: color('Background', '#0f0b0a'),
      lines: num('Lines', 6, 2, 14),
      layers: num('Layers', 3, 1, 4),
      twist: num('Twist', 1, -3, 3, 0.1),
      tilt: num('Tilt', 0.35, 0, 1, 0.05),
      spin: num('Spin', 0.3, -2, 2, 0.05),
      speed: num('Speed', 1, 0, 3, 0.1),
      glow: num('Glow', 1, 0, 3, 0.1),
      grain: num('Grain', 0.15, 0, 1, 0.05),
      paused: bool('Pause', false),
      mouseInteraction: bool('Follow the cursor', true),
      clickBurst: bool('Click wave', true),
      dpr: num('Pixel ratio cap', 1.5, 0.5, 2, 0.25),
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
      'Glowing bands of heat rise through shimmering air, with a few embers. The cursor warms them and a click sends out a ring.',
    controls: {
      colors: colors('Cold to hot', ['#4b1626', '#b22a18', '#f2701d', '#f7b538', '#fff1d0']),
      backgroundColor: color('Background', '#120b0a'),
      source: select('Heat rises from', 'bottom', ['bottom', 'top', 'left', 'right', 'center']),
      spacing: num('Band spacing', 1, 0.4, 3, 0.1),
      spread: num('Spread', 1, 0.3, 3, 0.1),
      heat: num('Heat', 1, 0.2, 2, 0.1),
      shimmer: num('Shimmer', 0.6, 0, 3, 0.1),
      embers: num('Embers', 0.4, 0, 1, 0.1),
      grain: num('Grain', 0.25, 0, 1, 0.05),
      speed: num('Speed', 1, -3, 3, 0.1),
      paused: bool('Pause', false),
      mouseInteraction: bool('Follow the cursor', true),
      clickWave: bool('Click wave', true),
      dpr: num('Pixel ratio cap', 1.5, 0.5, 2, 0.25),
    },
    demo: ({ props }) => <Heatwave {...props} />,
    usage: (p) => bgUsage(jsx('Heatwave', p)),
  },
  {
    slug: 'silk-ridges',
    name: 'Silk Ridges',
    category: 'Backgrounds',
    fill: true,
    description:
      'Sheets of silk fold over each other and catch the light along their edges. The cursor carries a lamp of its own.',
    controls: {
      colors: colors('Silk colours', ['#ff7a3c', '#f7b766', '#f28b82', '#e2506a', '#5fa9b8']),
      clothColor: color('Cloth in shade', '#4a1b22'),
      backgroundColor: color('Background', '#1a0c10'),
      folds: num('Folds', 7, 2, 16, 1),
      angle: num('Direction', 38, -90, 90, 1),
      curl: num('Curl', 1, 0, 2, 0.1),
      crowd: num('Gather to one side', 0.5, -1.5, 1.5, 0.1),
      softness: num('Softness', 1, 0.2, 2, 0.1),
      sheen: num('Sheen', 1, 0, 2, 0.1),
      glow: num('Edge light', 1, 0, 2, 0.1),
      grain: num('Grain', 0.25, 0, 1, 0.05),
      speed: num('Speed', 1, 0, 4, 0.1),
      paused: bool('Pause', false),
      mouseInteraction: bool('Light follows the cursor', true),
      dpr: num('Pixel ratio cap', 1.5, 0.5, 2, 0.25),
    },
    demo: ({ props }) => <SilkRidges {...props} />,
    usage: (p) => bgUsage(jsx('SilkRidges', p)),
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
