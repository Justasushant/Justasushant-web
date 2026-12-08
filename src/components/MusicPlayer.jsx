import { useEffect, useId, useRef, useState } from 'react'
import { music } from '../data/music.js'
import './MusicPlayer.css'

export default function MusicPlayer() {
  const [open, setOpen] = useState(false)
  const [enabled, setEnabled] = useState(false)
  const [selected, setSelected] = useState(() => { try { return music.find(song => song.id === localStorage.getItem('portfolio-music'))?.id || music[0].id } catch { return music[0].id } })
  const container = useRef(null)
  const toggle = useRef(null)
  const id = useId()
  const song = music.find(song => song.id === selected)
  useEffect(() => {
    if (!open) return
    const outside = event => { if (!container.current.contains(event.target)) setOpen(false) }
    const escape = event => { if (event.key === 'Escape') { setOpen(false); toggle.current?.focus() } }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape) }
  }, [open])
  return <div className="music-dock" ref={container}>
    <button className="music-dock__toggle" ref={toggle} aria-label="Change music" aria-expanded={open} aria-controls={id} onClick={() => { setOpen(!open); if (!open) setEnabled(true) }}><span aria-hidden="true">♫</span><span className="music-dock__label">Change music</span><span className="music-dock__chevron" aria-hidden="true">⌄</span></button>
    <section hidden={!open} id={id} className="music-dock__panel" aria-label="Background music">
      <div className="music-dock__heading"><h2>A little background music</h2><button aria-label="Close music controls" onClick={() => { setOpen(false); toggle.current?.focus() }}>✕</button></div>
      <label htmlFor={`${id}-song`}>Choose a track</label>
      <select id={`${id}-song`} value={selected} onChange={event => { setSelected(event.target.value); setEnabled(true); try { localStorage.setItem('portfolio-music', event.target.value) } catch {} }}>{music.map(track => <option key={track.id} value={track.id}>{track.name} · {track.artist}</option>)}</select>
      {enabled ? <iframe key={song.id} title={`Spotify player: ${song.name}`} src={`https://open.spotify.com/embed/track/${song.id}?utm_source=generator&theme=0`} width="100%" height="152" frameBorder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" allowFullScreen /> : <button className="music-dock__load" onClick={() => setEnabled(true)}>Load player</button>}
      <div className="music-dock__footer"><a href={song.url} target="_blank" rel="noreferrer">Open in Spotify ↗</a><button onClick={() => setEnabled(false)} disabled={!enabled}>Stop music</button></div>
      <p>Press play in Spotify. You can close this panel and keep browsing.</p>
    </section>
  </div>
}
