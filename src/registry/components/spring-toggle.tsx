import { useState } from 'react'

interface SpringToggleProps {
  defaultChecked?: boolean
  onChange?: (checked: boolean) => void
  label?: string
  /** Track colour when it is on */
  color?: string
  className?: string
}

export default function SpringToggle({
  defaultChecked = false,
  onChange,
  label = 'Toggle',
  color = '#e8500e',
  className = '',
}: SpringToggleProps) {
  const [on, setOn] = useState(defaultChecked)

  const toggle = () => {
    setOn(!on)
    onChange?.(!on)
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={toggle}
      className={`group relative h-10 w-[72px] shrink-0 cursor-pointer rounded-full bg-[#857668] transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current ${className}`}
      style={{ background: on ? color : undefined }}
    >
      {/* The knob stretches while it is held, then overshoots like a spring */}
      <span
        aria-hidden
        className={`absolute top-1 h-8 w-8 rounded-full bg-[#fffaf3] shadow-[0_2px_5px_rgba(26,14,8,.3)] transition-[left,right,width] duration-500 ease-[cubic-bezier(.34,1.7,.64,1)] group-active:w-10 motion-reduce:transition-none ${
          on ? 'left-9 group-active:left-7' : 'left-1'
        }`}
      />
    </button>
  )
}
