import { createContext, useContext, useEffect, useId, useRef, useState } from 'react'
import { music } from '../data/music.js'
import { loadSpotifyEmbed } from './spotifyEmbed.js'
import './MusicPlayer.css'

function Icon({ name, ...props }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{name === 'music' ? <><path d="M9 18V5l11-2v13M9 8l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="17" cy="16" rx="3" ry="2.5"/></> : name === 'chevron' ? <path d="m6 9 6 6 6-6"/> : name === 'check' ? <path d="m5 12 4 4L19 6"/> : name === 'close' ? <path d="m6 6 12 12M18 6 6 18"/> : name === 'volume' ? <><path d="m11 5-6 4H2v6h3l6 4ZM15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14"/></> : name === 'pause' ? <><path d="M8 5v14M16 5v14" strokeWidth="4"/></> : <path d="m8 5 11 7-11 7Z" fill="currentColor" stroke="none"/>}</svg>
}

const MusicContext = createContext(null)

function MusicIcon({ song, playing }) {
  return <span className="music-icon" data-playing={playing} aria-hidden="true"><span className="music-icon__note"><Icon name="music" /></span><span className="music-icon__record"><img src={song.cover} alt="" width="38" height="38"/><span className="music-icon__grooves"/><span className="music-icon__hub"/></span></span>
}

export function MobileMusicControl({ onOpen }) {
  const music = useContext(MusicContext)
  if (!music) return null
  return <button className="mobile-menu-music" onClick={() => { music.open(); onOpen?.() }}><span><strong>Music</strong><small>{music.playing ? music.song.name : 'Piano & instrumentals'}</small></span><MusicIcon song={music.song} playing={music.playing}/></button>
}

export default function MusicPlayer({ children }) {
  const [open, setOpen] = useState(false)
  const [picker, setPicker] = useState(false)
  const [selected, setSelected] = useState(() => { try { return music.find(song => song.id === localStorage.getItem('portfolio-music'))?.id || music[0].id } catch { return music[0].id } })
  const [ready, setReady] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [status, setStatus] = useState('Loading Spotify…')
  const container = useRef(null), toggle = useRef(null), chooser = useRef(null), list = useRef(null), host = useRef(null), controller = useRef(null)
  const id = useId()
  const song = music.find(song => song.id === selected)
  const focusToggle = () => { if (toggle.current?.offsetParent) toggle.current.focus(); else document.querySelector('[data-mobile-menu-toggle]')?.focus() }

  useEffect(() => {
    let disposed = false, embed, autoplayTimer
    setReady(false); setPlaying(false); setStatus('Loading Spotify…')
    const target = document.createElement('div')
    host.current.replaceChildren(target)
    loadSpotifyEmbed().then(api => {
      if (disposed) return
      api.createController(target, { uri: `spotify:track:${song.id}`, width: '100%', height: 152 }, instance => {
        if (disposed) { instance.destroy(); return }
        embed = instance; controller.current = instance
        instance.addListener('ready', () => {
          if (disposed) return
          setReady(true); setStatus('Press play if music hasn’t started.')
          // Best effort: audible autoplay remains subject to browser and Spotify policies.
          if (window.self === window.top) {
            instance.play()
            autoplayTimer = window.setTimeout(() => { if (!disposed) { setPlaying(false); setStatus('Press play in Spotify if music hasn’t started.') } }, 3500)
          }
        })
        instance.addListener('playback_update', event => {
          if (disposed) return
          const active = !event.data.isPaused && !event.data.isBuffering
          if (active) clearTimeout(autoplayTimer)
          setPlaying(active)
          setStatus(event.data.isBuffering ? 'Buffering…' : active ? 'Playing' : 'Paused · press play to listen')
        })
      })
    }).catch(() => { if (!disposed) setStatus('Spotify couldn’t load. Open the track using the link below.') })
    return () => { disposed = true; clearTimeout(autoplayTimer); embed?.destroy(); controller.current = null }
  }, [song.id])

  useEffect(() => {
    if (!open) return
    const outside = event => { if (!container.current.contains(event.target)) { setOpen(false); setPicker(false) } }
    const escape = event => { if (event.key !== 'Escape') return; if (picker) { setPicker(false); chooser.current?.focus() } else { setOpen(false); focusToggle() } }
    document.addEventListener('pointerdown', outside); document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape) }
  }, [open, picker])
  useEffect(() => { if (picker) list.current?.querySelector('[aria-selected="true"]')?.focus() }, [picker])

  function choose(track) {
    setSelected(track.id); setPicker(false); chooser.current?.focus()
    try { localStorage.setItem('portfolio-music', track.id) } catch {}
  }
  function listKeys(event) {
    const options = [...list.current.querySelectorAll('[role="option"]')]
    const index = options.indexOf(document.activeElement)
    const next = event.key === 'ArrowDown' ? (index + 1) % options.length : event.key === 'ArrowUp' ? (index - 1 + options.length) % options.length : event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1 : null
    if (next !== null) { event.preventDefault(); options[next].focus() }
  }
  return <MusicContext.Provider value={{ song, playing, open: () => { setOpen(true); setPicker(false) } }}>{children}<div className="music-dock" ref={container} data-playing={playing}>
    <button className="music-dock__toggle" ref={toggle} aria-label="Music controls" title={playing ? `Playing: ${song.name}` : 'Music controls'} aria-expanded={open} aria-controls={id} onClick={() => { setOpen(!open); setPicker(false) }}><MusicIcon song={song} playing={playing}/></button>
    <section hidden={!open} id={id} className="music-dock__panel" aria-label="Background music">
      <div className="music-dock__heading"><div><span>THE SOUNDTRACK</span><h2>A little piano.</h2></div><button aria-label="Close music controls" onClick={() => { setOpen(false); setPicker(false); focusToggle() }}><Icon name="close" /></button></div>
      <div className="music-chooser">
        <button className="music-chooser__trigger" ref={chooser} aria-label="Choose a track" aria-haspopup="listbox" aria-expanded={picker} aria-controls={`${id}-tracks`} onClick={() => setPicker(!picker)} onKeyDown={event => { if (event.key === 'ArrowDown') { event.preventDefault(); setPicker(true) } }}><img src={song.cover} width="42" height="42" alt=""/><span><strong>{song.name}</strong><small>{song.artist}</small></span><Icon name="chevron" className={picker ? 'is-open' : ''}/></button>
        {picker && <div ref={list} role="listbox" aria-label="Instrumental tracks" id={`${id}-tracks`} className="music-chooser__list" onKeyDown={listKeys}>{music.map(track => <button role="option" aria-selected={selected === track.id} key={track.id} onClick={() => choose(track)}><img src={track.cover} width="36" height="36" alt="" loading="lazy"/><span><strong>{track.name}</strong><small>{track.artist} · {track.kind}</small></span>{selected === track.id && <Icon name="check"/>}</button>)}</div>}
      </div>
      <div className="music-dock__embed" ref={host}/>
      <div className="music-dock__transport"><button disabled={!ready} onClick={() => { if (playing) controller.current?.pause(); else controller.current?.play() }} aria-label={playing ? 'Pause music' : 'Play music'}><Icon name={playing ? 'pause' : 'play'}/></button><span aria-live="polite">{status}</span><a href={song.url} target="_blank" rel="noreferrer" aria-label={`Open ${song.name} on Spotify`}>↗</a></div>
      <p className="music-dock__volume"><Icon name="volume"/>Volume follows your device controls.</p>
    </section>
  </div></MusicContext.Provider>
}
