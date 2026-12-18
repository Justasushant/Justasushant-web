import { timingSafeEqual } from 'node:crypto'
import { publicSong, SPOTIFY_KEY } from '../server/spotify-record.js'

export const APPS = new Set(['Codex', 'Claude', 'Antigravity', 'VS Code'])
export const STATES = new Set(['online', 'working', 'afk', 'away', 'offline'])
const key = 'portfolio:activity:v1'
const offline = { status: 'offline', app: null, updatedAt: null }

function authorized(header, secret) {
  if (!secret || typeof header !== 'string') return false
  const a = Buffer.from(header), b = Buffer.from(`Bearer ${secret}`)
  return a.length === b.length && timingSafeEqual(a, b)
}

export function normalizeActivity(body, now = Date.now()) {
  if (!body || !STATES.has(body.status)) return null
  if (body.status === 'working' && !APPS.has(body.app)) return null
  return { status: body.status, app: body.status === 'working' ? body.app : null, updatedAt: new Date(now).toISOString() }
}

export function publicActivity(value, now = Date.now()) {
  if (!value || !STATES.has(value.status) || !Number.isFinite(Date.parse(value.updatedAt)) || now - Date.parse(value.updatedAt) > 90000) return offline
  return normalizeActivity(value, Date.parse(value.updatedAt)) || offline
}

export function createHandler({ env = process.env, request = fetch } = {}) {
  async function redis(command) {
    const url = env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL
    const token = env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN
    if (!url || !token) throw new Error('Storage unavailable')
    const response = await request(url, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(command), signal: AbortSignal.timeout(5000) })
    if (!response.ok) throw new Error('Storage unavailable')
    const data = await response.json()
    if (data.error) throw new Error('Storage unavailable')
    return data.result
  }
  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    if (req.method === 'POST') {
      if (!authorized(req.headers.authorization, env.ACTIVITY_WRITE_KEY)) return res.status(401).json({ error: 'Unauthorized' })
      if (Number(req.headers['content-length'] || 0) > 1024) return res.status(413).json({ error: 'Payload too large' })
      let body = req.body
      try { if (typeof body === 'string') body = JSON.parse(body) } catch { return res.status(400).json({ error: 'Invalid JSON' }) }
      const value = normalizeActivity(body)
      if (!value) return res.status(400).json({ error: 'Invalid activity' })
      try {
        await redis(['SET', key, JSON.stringify(value), 'EX', '90'])
        return res.status(200).json({ ok: true })
      } catch { return res.status(503).json({ error: 'Activity service unavailable' }) }
    }
    if (req.method !== 'GET') { res.setHeader('Allow', 'GET, POST'); return res.status(405).json({ error: 'Method not allowed' }) }
    try {
      const [value, spotify] = await redis(['MGET', key, SPOTIFY_KEY])
      const activity = publicActivity(value ? JSON.parse(value) : null)
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=10, must-revalidate')
      return res.status(200).json({ ...activity, song: activity.status !== 'offline' && spotify ? publicSong(JSON.parse(spotify)) : null })
    } catch { return res.status(503).json({ error: 'Activity service unavailable' }) }
  }
}

export default createHandler()
