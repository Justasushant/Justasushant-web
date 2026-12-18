// Shared, deliberately simple pages keep attention on the transition itself.
const pages = [
  { background: '#f8f4ee', color: '#1a0e08' },
  { background: '#e8500e', color: '#1a0e08' },
  { background: '#233b35', color: '#f8f4ee' },
  { background: '#29233b', color: '#f8f4ee' },
]

export const demoPagesFor = () =>
  pages.map(({ background, color }, index) => (
    <section
      key={index}
      className="@container grid size-full place-items-center overflow-hidden"
      style={{ background, color }}
    >
      <h2
        className="whitespace-nowrap px-5 text-center font-semibold leading-none tracking-tight"
        style={{ fontSize: 'clamp(2rem, 12cqw, 8rem)' }}
      >
        PAGE {index + 1}
      </h2>
    </section>
  ))
