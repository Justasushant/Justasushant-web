import { techStack } from '../data/techStack.js'

export default function TechStack() {
  return <div className="tech-stack">{techStack.map(group => <div key={group.title}><p className="tech-stack__label">{group.title}</p><ul>{group.items.map(([name,id]) => <li key={id}><span className="tech-stack__icon"><img src={`/icons/stack/${id}.svg`} width="26" height="26" alt="" loading="lazy"/></span><span>{name}</span></li>)}</ul></div>)}</div>
}
