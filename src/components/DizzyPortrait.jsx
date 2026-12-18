// Facial features are part of the edited portrait; only the orbiting stars are overlays.
export default function DizzyPortrait() {
  return <svg className="portrait-hero__dizzy" viewBox="0 0 1100 1100" aria-hidden="true">
    <g className="dizzy-halo" fill="none" stroke="#ba8644" strokeWidth="4"><ellipse cx="590" cy="90" rx="215" ry="55" transform="rotate(-8 590 90)" /></g>
    {[0,1,2].map(index => <g className="dizzy-star" key={index} style={{ '--star-delay': `${index * -.7}s` }}><path d="M0 -19 6 -6 21 -4 10 6 13 21 0 14 -13 21 -10 6 -21 -4 -6 -6Z" fill="#ffd76b" stroke="#8e5c28" strokeWidth="2.5" strokeLinejoin="round" /></g>)}
  </svg>
}
