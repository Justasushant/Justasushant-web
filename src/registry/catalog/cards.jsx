import SpotlightCard from '../components/spotlight-card.tsx'
import TiltCard from '../components/tilt-card.tsx'
import GlassCard from '../components/glass-card.tsx'
import BorderBeamCard from '../components/border-beam-card.tsx'
import FlipCard from '../components/flip-card.tsx'
import ExpandPanels from '../components/expand-panels.tsx'
import StackCards from '../components/stack-cards.tsx'
import FocusCards from '../components/focus-cards.tsx'
import FolderCard from '../components/folder-card.tsx'
import TerminalLoop from '../components/terminal-loop.tsx'
import ChatLoop from '../components/chat-loop.tsx'
import DeployLoop from '../components/deploy-loop.tsx'
import { bool, color, colors, indent, jsx, lines, num, select, text } from '../controls.js'
import { ossTerminalLines as terminalLines } from '../../data/opensource.js'

const chatMessages = [
  { from: 'them', text: 'Did you water my plants?' },
  { from: 'me', text: 'Yes. All four of them.' },
  { from: 'them', text: 'There are five.' },
  { from: 'me', text: 'There were five.' },
  { from: 'them', text: 'Which one.' },
]

const deploySteps = [
  { label: 'Cloning repository', detail: 'github.com/Justasushant/Justasushant-web' },
  { label: 'Installing dependencies', detail: '214 packages in 6.2s' },
  { label: 'Building', detail: '86 pages generated' },
  { label: 'Running checks', detail: 'all passed' },
  { label: 'Assigning domain', detail: 'sushant.coneiz.com' },
]
// Drawn for the Lab. Usage snippets get the full address, so they work anywhere
const scene = (name) => `/images/scenes/${name}.svg`
const live = (value) => JSON.parse(JSON.stringify(value).replaceAll('"/images/', '"https://sushant.coneiz.com/images/'))
const Scene = ({ name, className = '', children }) => (
  <div className={`bg-cover bg-center ${className}`} style={{ backgroundImage: `url(${scene(name)})` }}>
    {children}
  </div>
)

// A card tag wrapping some placeholder content in the usage snippet
const wrap = (name, props, content) => jsx(name, props, content)

const deck = [
  ['dune', 'Dune', 'Drag me either way'],
  ['harbour', 'Harbour', 'Or use the arrow keys'],
  ['forest', 'Forest', 'I go to the back'],
  ['canyon', 'Canyon', 'Last one, then we start over'],
]

const places = [
  { title: 'Forest', subtitle: 'Best before 7 am', image: scene('forest'), color: '#335e4d' },
  { title: 'Dune', subtitle: 'Bring more water', image: scene('dune'), color: '#dc8440' },
  { title: 'Glacier', subtitle: 'Go while it is there', image: scene('glacier'), color: '#557f97' },
  { title: 'Harbour', subtitle: 'Fish market on Fridays', image: scene('harbour'), color: '#1f5f6b' },
  { title: 'Canyon', subtitle: 'Four hours down, six up', image: scene('canyon'), color: '#b34f2c' },
  { title: 'Meadow', subtitle: 'Mind the cows', image: scene('meadow'), color: '#a9c05a' },
]

export default [
  {
    slug: 'spotlight-card',
    name: 'Spotlight Card',
    category: 'Cards',
    description: 'A light follows the cursor along the border and across the surface.',
    controls: {
      glowColor: color('Light colour', '#ff7a2e'),
      background: color('Card colour', '#211a15'),
      radius: num('Light radius (px)', 240, 60, 600, 10),
    },
    demo: ({ props }) => (
      <SpotlightCard {...props} className="w-80 max-w-[85%] text-[#f3ece1]">
        <p className="text-[#c4b8ab]">Night train</p>
        <p className="mt-1 text-2xl font-semibold tracking-tight">Jaipur to Udaipur</p>
        <dl className="mt-8 flex justify-between">
          <div>
            <dt className="text-sm text-[#c4b8ab]">Leaves</dt>
            <dd className="text-xl font-semibold tabular-nums">22:15</dd>
          </div>
          <div>
            <dt className="text-sm text-[#c4b8ab]">Arrives</dt>
            <dd className="text-xl font-semibold tabular-nums">06:05</dd>
          </div>
          <div>
            <dt className="text-sm text-[#c4b8ab]">Berth</dt>
            <dd className="text-xl font-semibold tabular-nums">B2, 34</dd>
          </div>
        </dl>
      </SpotlightCard>
    ),
    usage: (p) =>
      wrap('SpotlightCard', { ...p, className: 'w-80 text-white' }, '<h3>Jaipur to Udaipur</h3>\n<p>Leaves at 22:15</p>'),
  },
  {
    slug: 'tilt-card',
    name: 'Tilt Card',
    category: 'Cards',
    stage: '#efe6d8',
    description: 'A card that tilts in 3D toward the cursor, with a moving glare. The content floats above the surface.',
    controls: {
      maxTilt: num('Max tilt (deg)', 14, 0, 45),
      depth: num('Content depth (px)', 50, 0, 150, 5),
      background: color('Card colour', '#29233b'),
    },
    demo: ({ props }) => (
      <TiltCard {...props} className="h-48 w-80 max-w-[85%] text-[#f3ece1]">
        <div className="flex h-full flex-col justify-between">
          <div className="flex items-start justify-between">
            <p className="text-lg font-semibold leading-tight">
              City
              <br />
              Library
            </p>
            <svg viewBox="0 0 48 40" className="h-10" fill="none" stroke="#f4b942" strokeWidth="3" strokeLinejoin="round" aria-hidden>
              <path d="M24 9C18 4 10 3 3 4v29c7-1 15 0 21 5 6-5 14-6 21-5V4c-7-1-15 0-21 5zM24 9v29" />
            </svg>
          </div>
          <div className="flex items-end justify-between">
            <p>
              <span className="block text-sm opacity-75">Reader</span>
              <span className="font-semibold">Asha Rao</span>
            </p>
            <p className="tabular-nums">No. 04172</p>
          </div>
        </div>
      </TiltCard>
    ),
    usage: (p) => wrap('TiltCard', { ...p, className: 'h-48 w-80 text-white' }, '<p>City Library</p>\n<p>Asha Rao</p>'),
  },
  {
    slug: 'glass-card',
    name: 'Glass Card',
    category: 'Cards',
    fill: true,
    description: 'A frosted glass panel. Put it over a photo and the picture blurs behind it.',
    controls: {
      blur: num('Frost (px)', 16, 0, 60),
      tint: color('Tint', '#1a0e08'),
      opacity: num('Tint strength (%)', 32, 0, 100, 2),
    },
    demo: ({ props }) => (
      <Scene name="harbour" className="grid size-full place-items-center">
        <GlassCard {...props} className="w-72 max-w-[85%] text-white">
          <p className="font-semibold">Old Harbour</p>
          <p className="mt-6 text-6xl font-semibold tracking-tighter">24°</p>
          <p className="mt-1">Clear until this evening</p>
          <p className="mt-6 flex justify-between border-t border-white/30 pt-4 text-sm">
            <span>High tide</span>
            <span className="font-semibold tabular-nums">18:40</span>
          </p>
        </GlassCard>
      </Scene>
    ),
    usage: (p) => `<div className="grid h-96 place-items-center bg-[url(https://sushant.coneiz.com/images/scenes/harbour.svg)] bg-cover">
${indent(wrap('GlassCard', { ...p, className: 'w-72 text-white' }, '<p>Old Harbour</p>\n<p className="text-6xl">24°</p>'), 2)}
</div>`,
  },
  {
    slug: 'border-beam-card',
    name: 'Border Beam Card',
    category: 'Cards',
    description: 'Beams of light chase each other around the edge. Good for anything that is still working.',
    controls: {
      colors: colors('Beam colours', ['#ff7a2e', '#f4b942']),
      duration: num('Seconds per lap', 6, 1, 15, 0.5),
      length: num('Beam length (px)', 110, 20, 300, 5),
      width: num('Border width (px)', 2, 1, 8, 0.5),
      radius: num('Corner radius (px)', 18, 0, 48),
      background: color('Card colour', '#211a15'),
    },
    demo: ({ props }) => (
      <BorderBeamCard {...props} className="w-80 max-w-[85%] text-[#f3ece1]">
        <div className="flex items-center gap-4">
          <Scene name="meadow" className="size-14 shrink-0 rounded-lg" />
          <div>
            <p className="font-semibold">Backing up 214 photos</p>
            <p className="text-sm text-[#c4b8ab]">About four minutes left</p>
          </div>
        </div>
      </BorderBeamCard>
    ),
    usage: (p) => wrap('BorderBeamCard', { ...p, className: 'w-80 text-white' }, '<p>Backing up 214 photos</p>'),
  },
  {
    slug: 'terminal-loop',
    cardScale: 0.8,
    name: 'Terminal Loop',
    stage: '#c9d3c4',
    category: 'Cards',
    description: 'A terminal that types your commands and answers on a loop. Write your own lines and copy the code.',
    controls: {
      lines: lines('Lines (command + response)', terminalLines),
      title: text('Window title', '~/sushant/open-source'),
      prompt: text('Prompt symbol', '$'),
      typingSpeed: num('Typing speed (ms per letter)', 55, 10, 200, 5),
      pause: num('Pause before looping (ms)', 3500, 500, 10000, 250),
      accent: color('Accent colour', '#ff9a5c'),
    },
    demo: ({ props }) => <TerminalLoop {...props} className="mx-6 @max-md:text-[11px]" />,
    usage: (p) => jsx('TerminalLoop', p),
  },
  {
    slug: 'chat-loop',
    cardScale: 0.8,
    name: 'Chat Loop',
    stage: '#8fb9ae',
    category: 'Cards',
    description: 'A chat that plays itself, typing dots and all. Write the conversation and copy the code.',
    controls: {
      messages: lines('Messages', chatMessages, {
        main: ['text', 'Message'],
        sub: null,
        toneKey: 'from',
        tones: ['them', 'me'],
        blank: { from: 'them', text: 'Hey!' },
      }),
      contact: text('Contact name', 'Meera'),
      status: text('Status', 'Online'),
      typingTime: num('Typing time (ms)', 1100, 200, 4000, 100),
      pause: num('Pause before looping (ms)', 3500, 500, 10000, 250),
      accent: color('Your bubble colour', '#ff8a4c'),
    },
    demo: ({ props }) => <ChatLoop {...props} className="mx-6" />,
    usage: (p) => jsx('ChatLoop', p),
  },
  {
    slug: 'deploy-loop',
    cardScale: 0.8,
    name: 'Deploy Loop',
    stage: '#d9b8a3',
    category: 'Cards',
    description: 'A deploy log that ticks through its steps to "Ready", then starts again. Write your own steps.',
    controls: {
      steps: lines('Steps', deploySteps, {
        main: ['label', 'Step'],
        sub: ['detail', 'Detail when done (optional)'],
        tones: null,
        blank: { label: 'Running tests', detail: '42 passed' },
      }),
      project: text('Project', 'portfolio'),
      url: text('URL when ready', 'sushant.coneiz.com'),
      stepTime: num('Time per step (ms)', 1200, 200, 5000, 100),
      pause: num('Pause before looping (ms)', 3500, 500, 10000, 250),
      accent: color('Accent colour', '#8fc79a'),
    },
    demo: ({ props }) => <DeployLoop {...props} className="mx-6" />,
    usage: (p) => jsx('DeployLoop', p),
  },
  {
    slug: 'stack-cards',
    name: 'Stack Cards',
    category: 'Cards',
    stage: '#efe6d8',
    description: 'A deck of cards you swipe away. Each one goes to the back. Works with the arrow keys too.',
    controls: { threshold: num('Drag distance to throw (px)', 100, 20, 250, 5) },
    demo: ({ props }) => (
      <StackCards
        {...props}
        cards={deck.map(([name, title, note]) => (
          <Scene key={name} name={name} className="flex size-full flex-col justify-end">
            <div className="bg-[#fffaf2] p-4 text-[#1a0e08]">
              <p className="text-xl font-semibold">{title}</p>
              <p className="text-sm text-[#6f6156]">{note}</p>
            </div>
          </Scene>
        ))}
      />
    ),
    usage: (p) => `<StackCards
  threshold={${p.threshold}}
  cards={['dune', 'harbour', 'forest'].map((name) => (
    <img
      src={\`https://sushant.coneiz.com/images/scenes/\${name}.svg\`}
      alt={name}
      draggable={false}
      className="size-full object-cover"
    />
  ))}
/>`,
  },
  {
    slug: 'focus-cards',
    cardScale: 0.72,
    name: 'Focus Cards',
    category: 'Cards',
    stage: '#efe6d8',
    description: 'Hover one card, or tab to it, and the rest blur out of focus.',
    controls: { blur: num('Blur on the others (px)', 4, 0, 16) },
    demo: ({ props }) => (
      <div className="w-full max-w-xl px-6 [&>ul]:grid-cols-3">
        <FocusCards {...props} cards={places.map(({ subtitle, ...place }) => place)} />
      </div>
    ),
    usage: (p) => jsx('FocusCards', { ...p, cards: live(places.slice(0, 3)) }),
  },
  {
    slug: 'folder-card',
    name: 'Folder Card',
    category: 'Cards',
    stage: '#233b35',
    description: 'A folder that opens on hover as the photos inside fan out.',
    controls: {
      title: text('Title', 'Road trip'),
      subtitle: text('Subtitle', '48 photos'),
      color: color('Colour', '#f4b942'),
    },
    demo: ({ preview, props }) => {
      const photos = <FolderCard {...props} papers={['glacier', 'canyon', 'harbour'].map(scene)} />
      return preview ? (
        photos
      ) : (
        <div className="flex flex-wrap justify-center gap-10">
          {photos}
          <FolderCard title="Receipts" subtitle="Do not open" color="#e9a7a0" className="@max-md:hidden" />
        </div>
      )
    },
    usage: (p) => jsx('FolderCard', { ...p, papers: live(['glacier', 'canyon', 'harbour'].map(scene)) }),
  },
  {
    slug: 'flip-card',
    name: 'Flip Card',
    category: 'Cards',
    stage: '#b9543a',
    description: 'A card that flips in 3D on hover, tap or Enter to show its back.',
    controls: {
      direction: select('Direction', 'horizontal', ['horizontal', 'vertical']),
      duration: num('Flip time (ms)', 700, 150, 2000, 50),
      flipOnHover: bool('Flip on hover', true),
    },
    demo: ({ props }) => (
      <FlipCard
        {...props}
        label="Turn the postcard over"
        className="h-56 w-80 max-w-[85%] @md:h-64 @md:w-96"
        front={
          <Scene name="dune" className="size-full border-8 border-[#fffaf2] p-4">
            <p className="text-3xl font-bold leading-none tracking-tight text-[#7a2f14]">
              Greetings from
              <br />
              the desert
            </p>
          </Scene>
        }
        back={
          <div className="grid size-full grid-cols-2 bg-[#fffaf2] p-5 text-left text-[#29343f]">
            <p className="border-r border-[#29343f]/25 pr-4 text-sm leading-relaxed">
              The camel is called Rocket. This is a joke. We arrive on Tuesday, probably.
              <br />
              <br />
              Asha
            </p>
            <div className="flex flex-col items-end justify-between pl-4">
              <Scene name="glacier" className="h-14 w-12 outline-2 outline-offset-2 outline-dotted outline-[#29343f]/40" />
              <p className="w-full space-y-3 text-sm">
                <span className="block border-b border-[#29343f]/25 pb-0.5">The Raos</span>
                <span className="block border-b border-[#29343f]/25 pb-0.5">14 Lake Road</span>
                <span className="block border-b border-[#29343f]/25 pb-0.5">Udaipur</span>
              </p>
            </div>
          </div>
        }
      />
    ),
    usage: (p) => `${jsx('FlipCard', { ...p, className: 'h-64 w-96' }).replace(/\s*\/>$/, '')}
  front={<div className="size-full bg-amber-400 p-5">Greetings from the desert</div>}
  back={<div className="size-full bg-orange-50 p-5">We arrive on Tuesday, probably.</div>}
/>`,
  },
  {
    slug: 'expand-panels',
    name: 'Expand Panels',
    category: 'Cards',
    stage: '#efe6d8',
    description: 'A picture gallery whose panels stretch open on hover, tap or focus.',
    controls: { grow: num('Open panel width (× others)', 5, 1.5, 10, 0.5) },
    demo: ({ props }) => <ExpandPanels {...props} className="px-6 @max-md:[&>button:nth-child(n+4)]:hidden" panels={places.slice(0, 5)} />,
    usage: (p) => jsx('ExpandPanels', { ...p, panels: live(places.slice(0, 3)) }),
  },
]
