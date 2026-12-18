import { useEffect, useId, useRef } from 'react'

// Native dialog supplies focus containment, Escape support and focus restoration.
export default function Modal({ title, children, onClose, wide = false }) {
  const ref = useRef(null)
  const id = useId()
  useEffect(() => {
    const dialog = ref.current
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialog.showModal()
    return () => { dialog.close(); document.body.style.overflow = overflow }
  }, [])
  return <dialog ref={ref} aria-labelledby={id} onClose={() => { if (!ref.current.open) onClose() }} onClick={event => { if (event.target === event.currentTarget) { const b = ref.current.getBoundingClientRect(); if (event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom) onClose() } }} className={`portfolio-modal ${wide ? 'portfolio-modal--wide' : ''}`}>
    <header className="portfolio-modal__header"><h2 id={id}>{title}</h2><button type="button" onClick={onClose} aria-label="Close dialog">✕</button></header>
    <div className="portfolio-modal__body">{children}</div>
  </dialog>
}
