export default function TechStack() {
  return <ul className="skills-icons" aria-label="Skills">{[['React','react'],['Next.js','nextdotjs'],['Vue','vuedotjs'],['Python','python']].map(([name,id]) => <li key={id}><span className="skills-icons__item" tabIndex={0} role="img" aria-label={name}><img src={`/icons/stack/${id}.svg`} width="32" height="32" alt="" loading="lazy"/><span className="skills-icons__tooltip" aria-hidden="true">{name}</span></span></li>)}</ul>
}
