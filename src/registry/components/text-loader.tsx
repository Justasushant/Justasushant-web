interface TextLoaderProps {
  text?: string
  color?: string
  className?: string
}

export default function TextLoader({
  text = 'Loading',
  color = 'currentColor',
  className = 'text-4xl font-semibold tracking-tight',
}: TextLoaderProps) {
  return (
    <div role="status" className={`flex ${className}`} style={{ color }}>
      <style>{`
        @keyframes text-loader-letter { 0%, 70%, 100% { opacity: 0.3 } 30% { opacity: 1 } }
        @media (prefers-reduced-motion: no-preference) {
          @keyframes text-loader-letter { 0%, 70%, 100% { opacity: 0.3; transform: none } 30% { opacity: 1; transform: translateY(-0.18em) } }
        }
      `}</style>
      <span className="sr-only">{text}</span>
      {Array.from(`${text}...`).map((char, i) => (
        <span
          key={i}
          aria-hidden
          className="whitespace-pre"
          style={{ animation: `text-loader-letter 1.6s ease-in-out ${i * 0.08}s infinite both` }}
        >
          {char}
        </span>
      ))}
    </div>
  )
}
