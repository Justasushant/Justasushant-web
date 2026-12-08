import { useState } from 'react'
import Modal from './Modal.jsx'
import { games, gameImage } from '../data/games.js'

function Game({ game }) {
  return <figure className="game-cover"><div className={`game-cover__art ${game.slug ? 'game-cover__art--logo' : ''}`}><img src={gameImage(game)} alt={`${game.name} cover and logo`} loading="lazy" width="460" height="215" /></div><figcaption>{game.name}{game.favorite && <span>Favourite franchise</span>}</figcaption></figure>
}

export default function GamesGallery() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const visible = games.filter(game => game.name.toLowerCase().includes(query.trim().toLowerCase()))
  const preview = [242050,33230,12120,'Minecraft',814380,2215430].map(key => games.find(game => game.id === key || game.name === key)).filter(Boolean)
  return <section className="games-shelf" aria-labelledby="games-heading">
    <div className="games-shelf__heading"><div><h3 id="games-heading">Games I’ve played</h3><p>Assassin’s Creed is my favourite franchise.</p></div><button className="games-view-all" onClick={() => { setQuery(''); setOpen(true) }}>View all {games.length} <span aria-hidden="true">↗</span></button></div>
    <div className="games-preview">{preview.map(game => <Game key={game.name} game={game} />)}</div>
    {open && <Modal title="Games I’ve played" wide onClose={() => setOpen(false)}><div className="games-library-toolbar"><label><span className="sr-only">Search games</span><input type="search" placeholder="Find a game…" value={query} onChange={event => setQuery(event.target.value)} /></label><span aria-live="polite">{visible.length} games</span></div><div className="games-gallery">{visible.map(game => <Game key={game.name} game={game} />)}</div>{!visible.length && <p className="games-library-empty">No games match that search.</p>}<p className="games-gallery-credit">Game artwork and wordmarks belong to their respective publishers.</p></Modal>}
  </section>
}
