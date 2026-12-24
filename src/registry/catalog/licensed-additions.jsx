import { useEffect, useState } from 'react'
import { bool, colors, num, select, text, jsx } from '../controls.js'
import ThrusterButton from '../components/thruster-button.tsx'
import ProgressFoldButton from '../components/progress-fold-button.tsx'
import BubbleUpButton from '../components/bubble-up-button.tsx'
import RippleTank from '../components/ripple-tank.tsx'

function FoldDemo({ label, variant, size, status, progress }) {
  const [loading, setLoading] = useState(false)
  const [fill, setFill] = useState(0)
  useEffect(() => {
    if (!loading) return
    const start = performance.now()
    let frame
    function advance(now) {
      const value = Math.min(100, (now - start) / 22)
      setFill(value)
      if (value < 100) frame = requestAnimationFrame(advance)
      else setLoading(false)
    }
    frame = requestAnimationFrame(advance)
    return () => cancelAnimationFrame(frame)
  }, [loading])
  return (
    <ProgressFoldButton
      size={size}
      variant={variant}
      status={loading ? 'loading' : status}
      progress={loading ? fill : progress}
      onClick={() => {
        if (!loading) {
          setFill(0)
          setLoading(true)
        }
      }}
    >
      {label}
    </ProgressFoldButton>
  )
}

export default [
  {
    slug: 'thruster-button',
    name: 'Thruster Button',
    category: 'Buttons',
    fill: true,
    description: 'A small rocket-powered control that banks and chases your pointer.',
    dependency: 'motion',
    controls: {
      label: text('Label', 'Launch'),
      thrust: num('Thrust', 3200, 1000, 7000, 100),
      tilt: num('Bank angle', 10, 0, 30),
    },
    stage: '#9cc3cf',
    // The button parks on the bottom edge of its box, so the demo gives it ground to stand on
    demo: ({ props: { label, ...props } }) => (
      <div className="absolute inset-0 flex flex-col">
        <div className="relative flex-1">
          <p className="pt-[12%] text-center text-lg font-semibold text-[#1a0e08]">Bring your cursor up here</p>
          <ThrusterButton {...props}>{label}</ThrusterButton>
        </div>
        <div className="h-[22%] bg-[#c2703d] shadow-[inset_0_10px_0_#a65a2c]" />
      </div>
    ),
    usage: ({ label, ...props }) =>
      '<div className="relative h-80 overflow-hidden">\n  ' +
      jsx('ThrusterButton', props, label) +
      '\n</div>',
  },
  {
    slug: 'progress-fold-button',
    stage: '#efe6d8',
    name: 'Progress Fold Button',
    category: 'Buttons',
    description: 'Click to lift the button face and reveal a progress indicator underneath.',
    controls: {
      label: text('Label', 'Download'),
      size: select('Size', 'md', ['sm', 'md', 'lg']),
      variant: select('Variant', 'primary', ['primary', 'secondary']),
      status: select('State', 'idle', ['idle', 'loading']),
      progress: num('Progress', 50, 0, 100),
    },
    demo: ({ props }) => <FoldDemo {...props} />,
    usage: ({ label, ...props }) => jsx('ProgressFoldButton', props, label),
  },
  {
    slug: 'bubble-up-button',
    stage: '#233b35',
    name: 'Bubble Up Button',
    category: 'Buttons',
    description: 'An animated rounded fill rises through the button on hover or focus.',
    dependency: 'motion',
    controls: { label: text('Label', 'Hover me!'), disabled: bool('Disabled', false) },
    demo: ({ props: { label, ...props } }) => <BubbleUpButton {...props}>{label}</BubbleUpButton>,
    usage: ({ label, ...props }) => jsx('BubbleUpButton', props, label),
  },
  {
    slug: 'ripple-tank',
    name: 'Ripple Tank',
    category: 'Backgrounds',
    fill: true,
    description: 'Move or tap to make waves bend the tiled floor beneath a shallow tank.',
    controls: {
      colors: colors('Water palette', ['#071319', '#164054', '#45818e', '#d1f2ff']),
      light: bool('Light theme', false),
      rain: bool('Idle raindrops', true),
    },
    demo: ({ props }) => <RippleTank {...props} />,
    usage: (props) =>
      '<div className="relative h-96 overflow-hidden">\n  ' + jsx('RippleTank', props) + '\n</div>',
  },
]
