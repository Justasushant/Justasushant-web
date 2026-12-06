import GlassCoins from '../components/glass-coins.tsx'
import AsciiStream from '../components/ascii-stream.tsx'
import SpectralTiles from '../components/spectral-tiles.tsx'
import StippleGradient from '../components/stipple-gradient.tsx'
import DitherWave from '../components/dither-wave.tsx'
import LiquidSwap from '../components/liquid-swap.tsx'
import { color, num, jsx } from '../controls.js'
import { bgUsage } from './shared.jsx'
export default [
  {
    slug: 'glass-coins',
    name: 'Glass Coins',
    category: 'Backgrounds',
    fill: true,
    description: 'Translucent tokens turn along a warm, undulating orbit.',
    controls: {
      color: color('Light colour', '#ff783d'),
      speed: num('Speed (0 = still)', 1, 0, 3, 0.1),
    },
    demo: ({ props }) => <GlassCoins {...props} />,
    usage: (p) => bgUsage(jsx('GlassCoins', p)),
  },
  {
    slug: 'ascii-stream',
    name: 'ASCII Stream',
    category: 'Backgrounds',
    fill: true,
    description: 'Seven ribbons of glyphs travel through a copper signal.',
    controls: {
      color: color('Light colour', '#ff783d'),
      speed: num('Speed (0 = still)', 1, 0, 3, 0.1),
    },
    demo: ({ props }) => <AsciiStream {...props} />,
    usage: (p) => bgUsage(jsx('AsciiStream', p)),
  },
  {
    slug: 'spectral-tiles',
    name: 'Spectral Tiles',
    category: 'Backgrounds',
    fill: true,
    description: 'A tiled glass surface catches a slowly moving amber light.',
    controls: {
      color: color('Light colour', '#ff783d'),
      speed: num('Speed (0 = still)', 1, 0, 3, 0.1),
    },
    demo: ({ props }) => <SpectralTiles {...props} />,
    usage: (p) => bgUsage(jsx('SpectralTiles', p)),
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
  {
    slug: 'liquid-swap',
    name: 'Liquid Swap',
    category: 'Elements',
    fill: true,
    description: 'Local artwork changes through an expanding glass lens.',
    controls: {
      color: color('Light colour', '#ff783d'),
      speed: num('Speed (0 = still)', 1, 0, 3, 0.1),
    },
    demo: ({ props }) => <LiquidSwap {...props} />,
    usage: (p) => bgUsage(jsx('LiquidSwap', p)),
  },
]
