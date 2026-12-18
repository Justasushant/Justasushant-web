import { timingSafeEqual } from 'node:crypto'
import { normalizeSong, SPOTIFY_KEY } from '../server/spotify-record.js'

export function createSpotifyHandler({ env = process.env, request = fetch } = {}) {
  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store')
    if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'Method not allowed' }) }
    const supplied = Buffer.from(req.headers.authorization || ''), expected = Buffer.from(`Bearer ${env.SPOTIFY_BRIDGE_KEY || ''}`)
    if (!env.SPOTIFY_BRIDGE_KEY || supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) return res.status(401).json({ error: 'Unauthorized' })
    if (Number(req.headers['content-length'] || 0) > 4096) return res.status(413).json({ error: 'Payload too large' })
    let body = req.body
    try { if (typeof body === 'string') body = JSON.parse(body) } catch { return res.status(400).json({ error: 'Invalid JSON' }) }
    if (!body || typeof body.playing !== 'boolean') return res.status(400).json({ error: 'Invalid playback state' })
    const song = normalizeSong(body)
    if (body.playing && !song) return res.status(400).json({ error: 'Song and artist are required' })
    try {
      const url = env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL
      const token = env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN
      if (!url || !token) throw new Error('Unavailable')
      const response = await request(url, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(song ? ['SET', SPOTIFY_KEY, JSON.stringify(song), 'EX', '60'] : ['DEL', SPOTIFY_KEY]), signal: AbortSignal.timeout(5000) })
      if (!response.ok || (await response.json()).error) throw new Error('Unavailable')
      return res.status(200).json({ ok: true })
    } catch { return res.status(503).json({ error: 'Playback service unavailable' }) }
  }
}

export default createSpotifyHandler()
