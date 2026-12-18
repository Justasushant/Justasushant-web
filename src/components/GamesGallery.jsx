import { useState } from 'react'
import Modal from './Modal.jsx'
import { games, gameLogo, gameKey } from '../data/games.js'

function Game({ game }) {
  return <figure className="game-cover"><div className={`game-cover__art game-cover__art--wordmark ${game.logoLight ? 'game-logo--light' : ''}`}><img src={gameLogo(game)} alt={`${game.name} logo`} loading="lazy" width="300" height="150" /></div><figcaption>{game.name}{game.favorite && <span>Favourite franchise</span>}</figcaption></figure>
}

export default function GamesGallery() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const visible = games.filter(game => game.name.toLowerCase().includes(query.trim().toLowerCase()))
  const preview = [242050,33230,12120,'Minecraft',814380,2215430,1593500,1262540,1817070,1222680,201870,115300].map(key => games.find(game => game.id === key || game.name === key)).filter(Boolean)
  return <section className="games-logo-shelf" aria-labelledby="games-heading">
    <div className="games-logo-shelf__intro"><h2 id="games-heading">I also like video games.</h2><button className="games-view-all" onClick={() => { setQuery(''); setOpen(true) }}>View all {games.length} <span aria-hidden="true">↗</span></button></div>
    <div className="games-logo-row">{preview.map(game => <button className={`game-logo ${game.logoLight ? 'game-logo--light' : ''}`} key={gameKey(game)} aria-label={game.name} aria-haspopup="dialog" onClick={() => { setQuery(game.name); setOpen(true) }}><img src={gameLogo(game)} alt="" width="100" height="60" loading="lazy"/><span className="game-logo__tooltip" role="tooltip">{game.name}</span></button>)}</div>
    <p className="games-logo-shelf__favourite">Assassin’s Creed is my favourite franchise.</p>
    {open && <Modal title="Games I’ve played" wide onClose={() => setOpen(false)}><div className="games-library-toolbar"><label><span className="sr-only">Search games</span><input type="search" placeholder="Find a game…" value={query} onChange={event => setQuery(event.target.value)} /></label><span aria-live="polite">{visible.length} games</span></div><div className="games-gallery">{visible.map(game => <Game key={game.name} game={game} />)}</div>{!visible.length && <p className="games-library-empty">No games match that search.</p>}<p className="games-gallery-credit">Game artwork and wordmarks belong to their respective publishers.</p></Modal>}
  </section>
}
