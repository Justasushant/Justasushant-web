// Draw directly over the original portrait so its face, glasses and silhouette stay aligned.
const spiral = Array.from({ length: 100 }, (_, index) => {
  const angle = index / 99 * Math.PI * 5
  const radius = 1 + index / 99 * 19
  return `${index ? 'L' : 'M'}${(Math.cos(angle) * radius).toFixed(2)} ${(Math.sin(angle) * radius).toFixed(2)}`
}).join(' ')

export default function DizzyPortrait() {
  return <svg className="portrait-hero__dizzy" viewBox="0 0 1100 1100" aria-hidden="true">
    {[[528,311,21],[683,364,21]].map(([x,y,angle], index) => <g key={x} transform={`translate(${x} ${y}) rotate(${angle})`}>
      <ellipse rx="40" ry="22" fill="#f9e4c9" stroke="#402821" strokeWidth="3" />
      <g className={`dizzy-spiral dizzy-spiral--${index}`}><path d={spiral} fill="none" stroke="#34241d" strokeWidth="4" strokeLinecap="round" /></g>
    </g>)}
    <g className="dizzy-halo" fill="none" stroke="#ba8644" strokeWidth="4"><ellipse cx="590" cy="90" rx="215" ry="55" transform="rotate(-8 590 90)" /></g>
    {[0,1,2].map(index => <g className="dizzy-star" key={index} style={{ '--star-delay': `${index * -.7}s` }}><path d="M0 -19 6 -6 21 -4 10 6 13 21 0 14 -13 21 -10 6 -21 -4 -6 -6Z" fill="#ffd76b" stroke="#8e5c28" strokeWidth="2.5" strokeLinejoin="round" /></g>)}
  </svg>
}
