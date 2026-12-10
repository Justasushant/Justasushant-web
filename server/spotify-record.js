export const SPOTIFY_KEY = 'portfolio:spotify:v1'

export function normalizeSong(value, now = Date.now()) {
  if (!value || value.playing !== true) return null
  if (typeof value.title !== 'string' || typeof value.artist !== 'string') return null
  const title = value.title.trim().slice(0, 200), artist = value.artist.trim().slice(0, 200)
  if (!title || !artist) return null
  const cover = typeof value.cover === 'string' && /^https:\/\/i\.scdn\.co\/image\/[a-zA-Z0-9]+$/.test(value.cover) ? value.cover : null
  const url = typeof value.url === 'string' && /^https:\/\/open\.spotify\.com\/(track|album|episode)\/[a-zA-Z0-9]{22}$/.test(value.url) ? value.url : null
  return { playing: true, title, artist, cover, url, updatedAt: new Date(now).toISOString() }
}

export function publicSong(value, now = Date.now()) {
  const updated = Date.parse(value?.updatedAt)
  if (!Number.isFinite(updated) || now - updated > 60000 || updated > now + 5000) return null
  return normalizeSong(value, updated)
}
