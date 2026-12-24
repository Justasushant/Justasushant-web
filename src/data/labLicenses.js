// Current source editions, rather than the visual reference, determine reuse rights.
const original = {
  author: 'Sushant Sharma',
  kind: 'Lab implementation',
  license: 'MIT',
  url: '/lab-licenses.txt',
}

const editions = {
  // Shown as a demo only: its licence allows use on a website, not handing out
  // the code, so the page links to the official source instead.
  'liquid-drag': {
    author: 'David Haz',
    kind: 'Adapted source',
    license: 'MIT + Commons Clause',
    url: 'https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md',
    source: 'https://reactbits.dev/components/liquid-drag',
  },
  'thruster-button': {
    author: 'Radium Coders',
    kind: 'Adapted source',
    license: 'Apache-2.0',
    url: 'https://github.com/radiumcoders/evil-buttons/blob/main/LICENSE',
    source: 'https://evilbuttons.com/r/thruster-button.json',
  },
  'progress-fold-button': {
    author: 'Lucas Bassetti',
    kind: 'Adapted source',
    license: 'MIT',
    url: 'https://github.com/LucasBassetti/godui/blob/main/LICENSE',
    source: 'https://godui.design/r/progress-fold-button.json',
  },
  'bubble-up-button': {
    author: 'Dinil Thilakarathne',
    kind: 'Adapted source',
    license: 'MIT',
    url: 'https://github.com/Dinil-Thilakarathne/sona-ui/blob/master/LICENSE',
    source: 'https://www.sonaui.com/docs/bubble-up-button',
  },
  'ripple-tank': {
    author: 'Hamza Al-Bulushi',
    kind: 'Adapted source',
    license: 'MIT',
    url: 'https://github.com/ham7a311/Vitrine/blob/main/LICENSE',
    source:
      'https://github.com/ham7a311/Vitrine/blob/main/src/registry/backgrounds/ripple-tank/RippleTank.tsx',
  },
  'infinite-image-field': {
    author: 'Harsh Jadhav',
    kind: 'Adapted source',
    license: 'MIT',
    url: 'https://github.com/harshjdhv/componentry/blob/main/LICENSE',
    source: 'https://github.com/harshjdhv/componentry',
  },
  'paper-plane-send': {
    author: 'Yash Bavadiya',
    kind: 'Adapted source',
    license: 'MIT',
    url: 'https://github.com/xevrion/ui-lab/blob/main/LICENSE',
    source: 'https://lab.xevrion.dev/lab/send-button',
  },
}

const paper = {
  ...original,
  dependency: 'Paper Shaders · Apache-2.0',
  dependencyUrl: 'https://github.com/paper-design/shaders/blob/main/LICENSE',
}
for (const slug of ['water', 'fluted-glass', 'liquid-metal', 'liquid-text', 'smoke-ring'])
  editions[slug] = paper
editions.highlighter = {
  ...original,
  dependency: 'Rough Notation · MIT',
  dependencyUrl: 'https://github.com/rough-stuff/rough-notation/blob/master/LICENSE',
}

const reviewedLabImplementations = new Set([
  'accordion',
  'android',
  'animated-tabs',
  'aurora',
  'avatar-stack',
  'bars-loader',
  'blur-in-text',
  'blur-switch',
  'book-flip',
  'border-beam-card',
  'brutal-button',
  'burn-carousel',
  'chat-loop',
  'check-list',
  'circle-reveal',
  'closing-scene',
  'columns-footer',
  'comic-button',
  'command-palette',
  'confetti-button',
  'copy-button',
  'cube-loader',
  'cube-rotate',
  'deploy-loop',
  'depth-zoom',
  'diagonal-switch',
  'distorted-button',
  'dither-wave',
  'dock',
  'dot-grid',
  'dots-loader',
  'expand-panels',
  'fireworks-button',
  'flashlight-text',
  'flickering-grid',
  'flip-card',
  'flow-field',
  'focus-cards',
  'folder-card',
  'glass-card',
  'glitch-switch',
  'glitch-text',
  'glow-border-button',
  'gradient-text',
  'grain-gradient',
  'grid-beams',
  'grid-loader',
  'heart-button',
  'heatwave',
  'highlight-text',
  'hold-button',
  'horizontal-scroll',
  'hover-grid',
  'infinity-loader',
  'iphone',
  'line-spiral',
  'liquid-button',
  'magnetic-button',
  'manga-button',
  'manga-loader',
  'manga-text',
  'marquee-footer',
  'marquee-text',
  'matrix-rain',
  'meteors',
  'morph-loader',
  'morphing-text',
  'mosaic-switch',
  'number-ticker',
  'orbit-loader',
  'panel-switch',
  'parallax-scroll',
  'particle-disintegration',
  'pixel-button',
  'pixel-prompt-button',
  'pulse-loader',
  'raindrop-shader',
  'rating',
  'reveal-footer',
  'ring-loader',
  'ripple-button',
  'safari',
  'scramble-text',
  'scroll-drum',
  'shimmer-button',
  'shiny-text',
  'silk-ridges',
  'smoky-button',
  'slide-fill-button',
  'snap-scroll',
  'sparkle-button',
  'speed-lines',
  'spider-sense-text',
  'split-flap',
  'split-reveal',
  'spotlight-card',
  'spring-toggle',
  'stack-cards',
  'stack-scroll',
  'starfield-warp',
  'stipple-gradient',
  'swing-switch',
  'tear-reveal',
  'tear-switch',
  'terminal-loop',
  'text-loader',
  'text-roll-button',
  'tilt-card',
  'toast-stack',
  'typewriter',
  'vinyl-album-card',
  'wavy-text',
  'word-rotate',
  'zoom-switch',
])

export function licenseFor(slug) {
  if (editions[slug]) return editions[slug]
  if (reviewedLabImplementations.has(slug)) return original
  throw new Error('Missing licence record for Lab component: ' + slug)
}

export const labCodeNotice = `MIT License

Copyright (c) 2026 Sushant Sharma

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`
