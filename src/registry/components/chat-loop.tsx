import { useEffect, useRef, useState } from 'react'

interface ChatMessage {
  /** 'them' shows on the left with a typing indicator first, 'me' on the right */
  from: 'me' | 'them'
  text: string
}

interface ChatLoopProps {
  messages: ChatMessage[]
  /** Name in the header */
  contact?: string
  status?: string
  /** How long "typing…" shows before their message, in ms */
  typingTime?: number
  /** Milliseconds to wait before the loop starts over */
  pause?: number
  accent?: string
  className?: string
}

export default function ChatLoop({
  messages,
  contact = 'Meera',
  status = 'Online',
  typingTime = 1100,
  pause = 3500,
  accent = '#ff8a4c',
  className = '',
}: ChatLoopProps) {
  // How many messages are visible, and whether the other side is "typing"
  const [shown, setShown] = useState(0)
  const [typing, setTyping] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Without motion the whole conversation is simply there
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(messages.length)
      return
    }
    const next = messages[shown]
    let delay: number
    let step: () => void

    if (!next) {
      delay = pause
      step = () => setShown(0)
    } else if (next.from === 'them' && !typing) {
      delay = 500
      step = () => setTyping(true)
    } else {
      delay = next.from === 'them' ? typingTime : 900
      step = () => {
        setTyping(false)
        setShown((n) => n + 1)
      }
    }

    const timeout = setTimeout(step, delay)
    return () => clearTimeout(timeout)
  }, [shown, typing, messages, typingTime, pause])

  useEffect(() => {
    const el = scrollRef.current
    el?.scrollTo({ top: el.scrollHeight, behavior: shown ? 'smooth' : 'auto' })
  }, [shown, typing])

  return (
    <div
      className={`flex h-96 w-full max-w-sm flex-col overflow-hidden rounded-2xl bg-[#fffaf2] text-left text-[#1a0e08] shadow-[0_18px_40px_-22px_rgba(0,0,0,0.45)] ${className}`}
    >
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          @keyframes chat-loop-in { from { opacity: 0; transform: translateY(8px) scale(0.96) } }
        }
        @keyframes chat-loop-dot { 0%, 60%, 100% { opacity: 0.3; transform: translateY(0) } 30% { opacity: 1; transform: translateY(-3px) } }
      `}</style>
      <div className="flex items-center gap-3 border-b border-black/10 px-4 py-3">
        <div
          className="grid size-9 place-items-center rounded-full text-sm font-bold"
          aria-hidden
          style={{ background: accent }}
        >
          {contact.slice(0, 1).toUpperCase()}
        </div>
        <div>
          <p className="text-sm font-semibold">{contact}</p>
          <p className="text-xs text-[#6f6156]">{typing ? 'Typing…' : status}</p>
        </div>
      </div>
      <div
        ref={scrollRef}
        className="flex flex-1 flex-col gap-2 overflow-y-auto p-4 [scrollbar-width:none]"
        // Focusable, so keyboard users can scroll back up
        tabIndex={0}
        role="log"
        aria-live="off"
        aria-label={`Chat with ${contact}`}
      >
        {messages.slice(0, shown).map((m, i) => (
          <p
            key={i}
            className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm leading-snug ${
              m.from === 'me' ? 'self-end rounded-br-sm' : 'self-start rounded-bl-sm bg-[#efe6d8]'
            }`}
            style={{
              background: m.from === 'me' ? accent : undefined,
              animation: 'chat-loop-in 0.3s cubic-bezier(.2, .8, .2, 1)',
            }}
          >
            {m.text}
          </p>
        ))}
        {typing && (
          <span
            aria-hidden
            className="flex gap-1 self-start rounded-2xl rounded-bl-sm bg-[#efe6d8] px-3.5 py-3"
            style={{ animation: 'chat-loop-in 0.3s ease-out' }}
          >
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="size-1.5 rounded-full bg-[#6f6156]"
                style={{ animation: `chat-loop-dot 1s ease-in-out ${i * 0.15}s infinite` }}
              />
            ))}
          </span>
        )}
      </div>
    </div>
  )
}
