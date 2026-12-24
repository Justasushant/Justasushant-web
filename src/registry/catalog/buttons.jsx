import MangaButton from '../components/manga-button.tsx'
import PixelButton from '../components/pixel-button.tsx'
import ComicButton from '../components/comic-button.tsx'
import SmokyButton from '../components/smoky-button.tsx'
import ShimmerButton from '../components/shimmer-button.tsx'
import HoldButton from '../components/hold-button.tsx'
import SparkleButton from '../components/sparkle-button.tsx'
import MagneticButton from '../components/magnetic-button.tsx'
import GlowBorderButton from '../components/glow-border-button.tsx'
import RippleButton from '../components/ripple-button.tsx'
import TextRollButton from '../components/text-roll-button.tsx'
import SlideFillButton from '../components/slide-fill-button.tsx'
import BrutalButton from '../components/brutal-button.tsx'
import ConfettiButton from '../components/confetti-button.tsx'
import CopyButton from '../components/copy-button.tsx'
import SpringToggle from '../components/spring-toggle.tsx'
import FireworksButton from '../components/fireworks-button.tsx'
import LiquidButton from '../components/liquid-button.tsx'
import HeartButton from '../components/heart-button.tsx'
import { bool, color, colors, jsx, num, select, text } from '../controls.js'
import { pascal, tag } from './shared.jsx'

// Most buttons: the demo renders the component with the live props,
// and the usage is the same element written out as JSX
// `stage` is the colour behind the demo
const button = (slug, name, Component, description, controls, stage) => ({
  slug,
  stage,
  name,
  category: 'Buttons',
  description,
  controls,
  demo: ({ props }) => <Component {...props} />,
  usage: (p) => tag(pascal(slug), p),
})

const label = (value) => text('Label', value)

export default [
  { ...button('smoky-button', 'Smoky Button', SmokyButton, 'Silky smoke drifts in from one end of a paper pill. Your cursor stirs it and a click sends a puff through.', {
    children: label('Start a project'),
    hint: text('Second line', 'Usually replies in a day'),
    colors: colors('Smoke colours', ['#e8500e', '#f6a13c', '#7c2438', '#1c1420']),
    surface: color('Paper', '#fffaf2'),
    textColor: color('Text', '#1a0e08'),
    arrowColor: color('Arrow', '#fffaf2'),
    showArrow: bool('Show the arrow', true),
    reach: num('Reach', 0.42, 0.1, 0.7, 0.02),
    swirl: num('Swirl', 1, 0.2, 2, 0.1),
    speed: num('Speed', 1, 0, 3, 0.1),
  }, '#e9dfd0'), cardScale: 0.85 },
  button('shimmer-button', 'Shimmer Button', ShimmerButton, 'A dark pill with a light sweep that glides across it now and then.', {
    children: label('Read the story'),
    shimmerColor: color('Shimmer colour', '#ffffff'),
    background: color('Background', '#1a0e08'),
  }, '#efe6d8'),
  button('magnetic-button', 'Magnetic Button', MagneticButton, 'Leans toward your cursor as it gets close, then snaps back.', {
    children: label('Hover near me'),
    strength: num('Pull strength', 0.35, 0, 1, 0.05),
  }),
  button('glow-border-button', 'Glow Border Button', GlowBorderButton, 'A rotating conic gradient that travels around the border.', {
    children: label('Open the project'),
    colors: colors('Border colours', ['#ff5b14', '#ffd9a0', '#5c2410', '#ff5b14']),
    duration: num('Seconds per turn', 4, 0.5, 12, 0.5),
    background: color('Button colour', '#1a0e08'),
  }, '#2b1a10'),
  button('ripple-button', 'Ripple Button', RippleButton, 'Material-style ink ripple that spreads from where you click.', {
    children: label('Save changes'),
    rippleColor: color('Ripple colour', '#ffd9c2'),
  }, '#efe6d8'),
  button('text-roll-button', 'Text Roll Button', TextRollButton, 'Each letter rolls up on hover with a staggered delay.', {
    text: text('Text', 'View the work'),
    stagger: num('Delay between letters (ms)', 25, 0, 120),
  }, '#233b35'),
  button('slide-fill-button', 'Slide Fill Button', SlideFillButton, 'A curved fill rises from below and flips the text colour.', {
    children: label('Let’s talk'),
    fillColor: color('Fill colour', '#ff7a2e'),
    fillTextColor: color('Text colour when full', '#1a0e08'),
  }),
  button('brutal-button', 'Brutal Button', BrutalButton, 'Neo-brutalist button with a hard shadow that presses flat.', {
    children: label('Press me'),
    color: color('Colour', '#ffde59'),
    shadowColor: color('Shadow colour', '#1a0e08'),
  }, '#3d63b8'),
  button('confetti-button', 'Confetti Button', ConfettiButton, 'Bursts a ring of confetti on every click. Zero dependencies.', {
    children: label('Celebrate'),
    count: num('Pieces', 28, 4, 120),
    colors: colors('Confetti colours', ['#ff6a2b', '#f4b942', '#f3ece1', '#5fb3a1', '#d9485f']),
  }, '#29233b'),
  button('copy-button', 'Copy Button', CopyButton, 'Copies a command to the clipboard and tells you honestly whether it worked.', {
    value: text('Text to copy', 'npm create vite@latest'),
    prefix: text('Prefix (not copied)', '$'),
  }),
  button('spring-toggle', 'Spring Toggle', SpringToggle, 'An accessible switch whose knob overshoots like a spring.', {
    label: text('Accessible label', 'Notifications'),
    defaultChecked: bool('Starts on', false),
    color: color('Colour when on', '#e8500e'),
  }, '#efe6d8'),
  button('hold-button', 'Hold Button', HoldButton, 'Press and hold to confirm. Let go early and the fill drains away.', {
    label: label('Hold to delete'),
    doneLabel: text('Done label', 'Deleted'),
    duration: num('Hold time (ms)', 1500, 200, 6000, 100),
    color: color('Colour', '#dc2f45'),
  }),
  button('sparkle-button', 'Sparkle Button', SparkleButton, 'Hover it and sparks flick off the edges, like a struck match.', {
    children: label('Strike it'),
    background: color('Button colour', '#1a0e08'),
    colors: colors('Spark colours', ['#ffffff', '#e8500e', '#1a0e08']),
  }, '#f4b942'),
  button('fireworks-button', 'Fireworks Button', FireworksButton, 'Every click launches rockets that burst into fireworks above the button.', {
    children: label('Light it up'),
    rockets: num('Rockets per click', 3, 1, 8),
    colors: colors('Firework colours', ['#ff7a2e', '#f4b942', '#ffe3b8', '#ef5a5a', '#8fd0c4']),
  }, '#1b2140'),
  button('liquid-button', 'Liquid Button', LiquidButton, 'Liquid rises inside on hover, with a rolling wave on top.', {
    children: label('Dive in'),
    color: color('Liquid colour', '#1f5f8b'),
    fillTextColor: color('Text colour when full', '#f3ece1'),
  }, '#dbe7e6'),
  {
    ...button('heart-button', 'Heart Button', HeartButton, 'A like button: the heart pops, sparks fly out and the counter rolls up.', {}, '#f2cfc4'),
    controls: {
      count: num('Starting likes', 128, 0, 9999),
      color: color('Heart colour', '#f43f5e'),
      burstColors: colors('Burst colours', ['#f43f5e', '#ff7a2e', '#f4b942', '#ffd9c2']),
    },
    usage: (p) => jsx('HeartButton', p),
  },
  button('comic-button', 'Comic Button', ComicButton, 'A chunky comic-book button. Every hit throws out a POW, BAM or ZAP starburst.', {
    children: label('Hit me'),
    color: color('Button colour', '#facc15'),
    burstColor: color('Burst colour', '#ef4444'),
  }, '#3d63b8'),
  button('pixel-button', 'Pixel Button', PixelButton, 'A crisp 8-bit button with stepped corners. It clicks down in hard steps and spits out pixels.', {
    children: label('Press start'),
    color: color('Colour', '#22c55e'),
    shadowColor: color('Shadow colour', '#052e16'),
  }, '#6d93d8'),
  {
    ...button('manga-button', 'Manga Button', MangaButton, 'Manga-style buttons with a hard ink shadow and sliding screentone. Hit one for a starburst sound effect.', {}),
    controls: {
      children: label('Read now'),
      variant: select('Style', 'ink', ['ink', 'paper', 'outline']),
      sfx: text('Sound effect', 'ドン!'),
    },
    demo: ({ preview, props }) => (
      <div className="grid size-full place-items-center bg-[#f2efe6]">
        {preview ? (
          <div className="flex flex-wrap items-center justify-center gap-5">
            <MangaButton>Read now</MangaButton>
            <MangaButton variant="paper" sfx="バン!">Subscribe</MangaButton>
          </div>
        ) : (
          <MangaButton {...props} />
        )}
      </div>
    ),
  },
]
