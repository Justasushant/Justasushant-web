interface Person {
  name: string
  /** Image URL. Without one, the initials are shown on a solid colour */
  src?: string
  color?: string
}

interface AvatarStackProps {
  people: Person[]
  /** How many avatars to show before the "+N" bubble */
  max?: number
  /** Avatar size in px */
  size?: number
  /** Colour of the gap between avatars. Match it to the background */
  ringColor?: string
  className?: string
}

const COLORS = ['#ff7a2e', '#f4b942', '#8fd0c4', '#e9a7a0', '#b9c7f0', '#d8cdbd']

const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

export default function AvatarStack({
  people,
  max = 5,
  size = 48,
  ringColor = '#17110d',
  className = '',
}: AvatarStackProps) {
  const visible = people.slice(0, max)
  const hidden = people.slice(max)
  const circle = 'grid place-items-center overflow-hidden rounded-full font-semibold text-[#1a0e08]'
  const dimensions = { width: size, height: size, fontSize: size * 0.32, boxShadow: `0 0 0 3px ${ringColor}` }

  return (
    <ul className={`group flex items-center ${className}`}>
      {visible.map((person, i) => (
        <li
          key={`${person.name}-${i}`}
          className="group/person relative transition-[margin,transform] duration-300 ease-out first:!ml-0 hover:z-10 hover:-translate-y-1.5 group-hover:!-ml-1 motion-reduce:transition-none"
          style={{ zIndex: visible.length - i, marginLeft: size * -0.26 }}
        >
          <div className={circle} style={{ ...dimensions, background: person.color ?? COLORS[i % COLORS.length] }}>
            {person.src ? (
              <img src={person.src} alt="" className="size-full object-cover" />
            ) : (
              <span aria-hidden>{initials(person.name)}</span>
            )}
          </div>
          {/* The name floats up on hover; screen readers get it as list text */}
          <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-md bg-[#f3ece1] px-2 py-1 text-xs font-medium text-[#1a0e08] opacity-0 transition-all group-hover/person:translate-y-0 group-hover/person:opacity-100 motion-reduce:transition-none">
            {person.name}
          </span>
        </li>
      ))}
      {hidden.length > 0 && (
        <li
          title={hidden.map((person) => person.name).join(', ')}
          className="relative transition-[margin] duration-300 group-hover:!-ml-1 motion-reduce:transition-none"
          style={{ marginLeft: size * -0.26 }}
        >
          <div className={`${circle} bg-[#3a2f27] !text-[#f3ece1]`} style={dimensions}>
            <span>
              +{hidden.length}
              <span className="sr-only"> more</span>
            </span>
          </div>
        </li>
      )}
    </ul>
  )
}
