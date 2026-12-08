// Games Sushant has played. Steam IDs identify publisher-supplied cover art.
export const games = [
  { name: "Assassin’s Creed IV: Black Flag", id: 242050, favorite: true },
  { name: 'Ghost of Tsushima', id: 2215430 },
  { name: 'Sekiro: Shadows Die Twice', id: 814380 },
  { name: 'God of War', id: 1593500 },
  { name: 'Marvel’s Spider-Man', id: 1817070 },
  { name: 'VALORANT', slug: 'valorant' },
  { name: 'Assassin’s Creed', id: 15100 },
  { name: 'Assassin’s Creed II', id: 15160 },
  { name: 'Assassin’s Creed Brotherhood', id: 48190 },
  { name: 'Assassin’s Creed Revelations', id: 201870 },
  { name: 'Assassin’s Creed III', id: 208480 },
  { name: 'The Amazing Spider-Man', id: 212580 },
  { name: 'The Amazing Spider-Man 2', id: 267550 },
  { name: 'Marvel’s Spider-Man 2', id: 2651280 },
  { name: 'Marvel’s Spider-Man: Miles Morales', id: 1817190 },
  { name: 'Fall Guys', id: 1097150 },
  { name: 'Minecraft', slug: 'minecraft' },
  { name: 'Grand Theft Auto: San Andreas', id: 12100 },
  { name: 'Grand Theft Auto: Vice City', id: 12110 },
  { name: 'Detroit: Become Human', id: 1222140 },
  { name: 'Call of Duty: Modern Warfare 2', id: 10180 },
  { name: 'Call of Duty: Modern Warfare 3', id: 115300 },
  { name: 'Hitman: Absolution', id: 203140 },
]

export const gameImage = game => `/images/games/${game.id ? `${game.id}.webp` : `${game.slug}.svg`}`
