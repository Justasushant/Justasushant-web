import { useState } from 'react'
import Modal from './Modal.jsx'
import { games, gameImage } from '../data/games.js'

function Game({ game }) {
  return <figure className="game-cover"><div className={`game-cover__art ${game.slug ? 'game-cover__art--logo' : ''}`}><img src={gameImage(game)} alt={`${game.name} cover and logo`} loading="lazy" width="460" height="215" /></div><figcaption>{game.name}{game.favorite && <span>Favourite franchise</span>}</figcaption></figure>
}

export default function GamesGallery() {
  const [open, setOpen] = useState(false)
  return <section className="games-shelf" aria-labelledby="games-heading">
    <div className="games-shelf__heading"><div><h3 id="games-heading">Away from the keyboard. Sometimes.</h3><p>Assassin’s Creed is my favourite franchise. A few others I’ve spent time with:</p></div><button className="ink-btn ghost" onClick={() => setOpen(true)}>View more games <span aria-hidden="true">↗</span></button></div>
    <div className="games-preview">{games.slice(0,6).map(game => <Game key={game.name} game={game} />)}</div>
    {open && <Modal title="Games I’ve played" wide onClose={() => setOpen(false)}><p className="games-gallery-note">{games.length} games from my list, and there are more. Assassin’s Creed is the one I keep coming back to.</p><div className="games-gallery">{games.map(game => <Game key={game.name} game={game} />)}</div><p className="games-gallery-credit">Game artwork and wordmarks belong to their respective publishers.</p></Modal>}
  </section>
}
