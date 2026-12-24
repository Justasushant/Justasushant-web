import { useState } from 'react'
import CheckList from '../components/check-list.tsx'
import Dock from '../components/dock.tsx'
import AnimatedTabs from '../components/animated-tabs.tsx'
import Accordion from '../components/accordion.tsx'
import ToastStack, { toast } from '../components/toast-stack.tsx'
import CommandPalette from '../components/command-palette.tsx'
import Rating from '../components/rating.tsx'
import AvatarStack from '../components/avatar-stack.tsx'
import { bool, color, indent, jsx, num, text } from '../controls.js'
import { Icon } from './icons.jsx'

const dockItems = [
  { label: 'Home', icon: <Icon name="home" />, color: '#e8500e', active: true },
  { label: 'Projects', icon: <Icon name="folder" />, color: '#2f6f8f' },
  { label: 'Design', icon: <Icon name="pen" />, color: '#c93f58', active: true },
  { label: 'Music', icon: <Icon name="music" />, color: '#b7791f' },
  { label: 'Messages', icon: <Icon name="chat" />, color: '#3a7d55', active: true },
  { label: 'Code', icon: <Icon name="code" />, color: '#5a4f86' },
  { label: 'Settings', icon: <Icon name="settings" />, color: '#6b5d51' },
]

const tabs = ['Week', 'Month', 'Year', 'All time']

const faq = [
  { title: 'Is everything here free?', content: 'Yes. Copy any component as TSX or JSX. Its page lists the licence, because a few are adapted from other people’s work.' },
  { title: 'Do I need any libraries?', content: 'React and Tailwind CSS. A few also need Motion or a shader package, and their pages say so.' },
  { title: 'Did you invent all of these?', content: 'No. Many rebuild an idea I liked somewhere else, and each page credits where it came from.' },
]

const commands = [
  { label: 'Open the Lab', group: 'Navigate', icon: <Icon name="flask" size={16} />, shortcut: 'G L' },
  { label: 'Go home', group: 'Navigate', icon: <Icon name="home" size={16} />, shortcut: 'G H' },
  { label: 'Copy component code', group: 'Actions', icon: <Icon name="copy" size={16} />, shortcut: '⌘C' },
  { label: 'Toggle fullscreen', group: 'Actions', icon: <Icon name="expand" size={16} />, shortcut: 'F' },
  { label: 'Send me an email', group: 'Contact', icon: <Icon name="mail" size={16} /> },
  { label: 'Message on WhatsApp', group: 'Contact', icon: <Icon name="phone" size={16} /> },
]

const toastMessages = [
  ['Draft saved', 'Last edited just now'],
  ['Link copied', 'Anyone with it can view'],
  ['Photo uploaded', 'IMG_2041.jpg, 3.2 MB'],
  ['Invite sent', 'Meera will get an email'],
  ['Backup finished', '1,204 files'],
]

const people = [
  { name: 'Aarav Mehta', color: '#ff7a2e' },
  { name: 'Diya Kapoor', color: '#f4b942' },
  { name: 'Kabir Singh', color: '#8fd0c4' },
  { name: 'Meera Iyer', color: '#e9a7a0' },
  { name: 'Rohan Das', color: '#b9c7f0' },
  { name: 'Ishita Rao' },
  { name: 'Vihaan Shah' },
]

// Shows which command ran, so choosing one does something
function PaletteDemo(props) {
  const [ran, setRan] = useState('')
  return (
    <div className="flex flex-col items-center gap-4">
      <CommandPalette {...props} contained commands={commands.map((c) => ({ ...c, onSelect: () => setRan(c.label) }))} />
      <p className="h-5 text-sm text-[#b5a89b]">{ran && `You ran “${ran}”`}</p>
    </div>
  )
}

export default [
  {
    slug: 'dock',
    name: 'Dock',
    stage: '#233b35',
    category: 'Elements',
    description: 'macOS-style dock: icons swell smoothly near the cursor and bounce when clicked.',
    controls: {
      size: num('Icon size (px)', 48, 24, 72),
      magnification: num('Magnification', 1.7, 1, 3, 0.1),
      distance: num('Reach (px)', 120, 40, 300, 5),
    },
    demo: ({ props }) => <Dock {...props} items={dockItems} />,
    usage: (p) => `<Dock
  size={${p.size}}
  magnification={${p.magnification}}
  distance={${p.distance}}
  items={[
    { label: 'Home', icon: <HomeIcon />, color: '#e8500e', active: true },
    { label: 'Music', icon: <MusicIcon />, color: '#b7791f' },
    { label: 'Settings', icon: <SettingsIcon />, color: '#6b5d51' },
  ]}
/>`,
  },
  {
    slug: 'animated-tabs',
    name: 'Animated Tabs',
    category: 'Elements',
    description: 'Segmented tabs with a springy pill that slides between them.',
    controls: {
      defaultIndex: num('Starting tab', 0, 0, 3),
      pillColor: color('Pill colour', '#f3ece1'),
      activeTextColor: color('Active text colour', '#1a0e08'),
    },
    demo: ({ props }) => <AnimatedTabs {...props} tabs={tabs} />,
    usage: (p) => jsx('AnimatedTabs', { tabs, ...p }),
  },
  {
    slug: 'accordion',
    cardScale: 0.66,
    name: 'Accordion',
    category: 'Elements',
    description: 'Smooth auto-height accordion with a plus that turns into a cross.',
    controls: { accent: color('Accent colour', '#ff7a2e') },
    demo: ({ props }) => <Accordion {...props} className="mx-6" items={faq} />,
    usage: (p) => jsx('Accordion', { ...p, items: faq.slice(0, 2) }),
  },
  {
    slug: 'toast-stack',
    name: 'Toast Stack',
    category: 'Elements',
    description: 'Stacked notifications that fan out and wait while you hover. Call toast() from anywhere.',
    stage: '#efe6d8',
    controls: {
      duration: num('Visible for (ms)', 4000, 1000, 15000, 250),
      accent: color('Tick colour', '#ff7a2e'),
    },
    demo: ({ props }) => (
      <>
        <button
          type="button"
          onClick={() => {
            const [title, description] = toastMessages[Math.floor(Math.random() * toastMessages.length)]
            toast(title, description)
          }}
          className="cursor-pointer rounded-full bg-[#1a0e08] px-6 py-3 font-semibold text-[#f3ece1] transition-transform active:scale-95"
        >
          Show a toast
        </button>
        <ToastStack {...props} contained />
      </>
    ),
    importLine: "import ToastStack, { toast } from '@/components/ui/toast-stack'",
    usage: (p) => `<>
  <button onClick={() => toast('Changes saved', 'Your work is safe.')}>Save</button>
  {/* Render once, near the root of your app */}
  ${jsx('ToastStack', p)}
</>`,
  },
  {
    slug: 'command-palette',
    name: 'Command Palette',
    category: 'Elements',
    fill: true,
    description: 'A ⌘K command menu with search, groups and full keyboard control.',
    controls: { placeholder: text('Placeholder', 'Type a command or search…') },
    demo: ({ props }) => <PaletteDemo {...props} />,
    usage: (p) => `<CommandPalette
  placeholder="${p.placeholder}"
  commands={[
    { label: 'Open the Lab', group: 'Navigate', icon: <FlaskIcon />, shortcut: 'G L' },
    { label: 'Go home', group: 'Navigate', icon: <HomeIcon />, shortcut: 'G H' },
    { label: 'Copy component code', group: 'Actions', icon: <CopyIcon />, shortcut: '⌘C' },
  ]}
/>`,
  },
  {
    slug: 'rating',
    name: 'Rating',
    category: 'Elements',
    description: 'Star rating with hover preview, labels and a little pop when you choose.',
    controls: {
      max: num('Stars', 5, 3, 10),
      defaultValue: num('Starting value', 0, 0, 10),
      color: color('Star colour', '#f4b942'),
    },
    demo: ({ props }) => <Rating {...props} />,
    usage: (p) => jsx('Rating', p),
  },
  {
    slug: 'avatar-stack',
    name: 'Avatar Stack',
    category: 'Elements',
    description: 'Overlapping avatars that spread apart on hover, with name tags.',
    controls: {
      max: num('Visible avatars', 5, 1, 7),
      size: num('Size (px)', 48, 24, 80),
    },
    demo: ({ props }) => <AvatarStack {...props} people={people} />,
    usage: (p) => jsx('AvatarStack', { ...p, people: people.slice(0, 3) }),
  },
  {
    slug: 'check-list',
    cardScale: 0.75,
    name: 'Check List',
    stage: '#d9a441',
    category: 'Elements',
    description: 'A crisp to-do list: the tick draws itself, the label strikes through and the progress bar snaps forward.',
    controls: {
      title: text('Title', 'Today'),
      color: color('Accent colour', '#ff7a2e'),
    },
    demo: ({ props }) => <CheckList {...props} />,
    usage: (p) => jsx('CheckList', { ...p, items: ['Sketch three rough ideas', 'Build it', 'Test it on a phone'] }),
  },
]
