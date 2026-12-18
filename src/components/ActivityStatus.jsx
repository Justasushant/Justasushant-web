import { useEffect, useState } from 'react'

const labels = { online: 'Online', working: 'Working', afk: 'AFK', away: 'Away', offline: 'Offline' }

export default function ActivityStatus() {
  const [activity, setActivity] = useState(null)
  const [expanded, setExpanded] = useState(false)
  useEffect(() => {
    let disposed = false, controller
    async function refresh() {
      if (document.hidden) return
      controller?.abort()
      const current = new AbortController()
      controller = current
      const timeout = setTimeout(() => current.abort(), 7000)
      try {
        const response = await fetch('/api/activity', { signal: current.signal })
        if (!response.ok) throw new Error('Unavailable')
        const value = await response.json()
        if (!disposed && !current.signal.aborted) setActivity(Object.hasOwn(labels, value.status) ? value : null)
      } catch { if (!disposed && controller === current) setActivity(null) }
      finally { clearTimeout(timeout) }
    }
    refresh()
    const interval = setInterval(refresh, 15000)
    document.addEventListener('visibilitychange', refresh)
    return () => { disposed = true; controller?.abort(); clearInterval(interval); document.removeEventListener('visibilitychange', refresh) }
  }, [])
  const stale = activity?.updatedAt && Date.now() - Date.parse(activity.updatedAt) > 90000
  const status = stale ? 'offline' : activity?.status
  const song = !stale && status !== 'offline' && activity?.song?.playing && Date.now() - Date.parse(activity.song.updatedAt) <= 60000 ? activity.song : null
  const appIcon = { Codex: 'chatgpt', Claude: 'claude', Antigravity: 'antigravity', 'VS Code': 'vscode' }[activity?.app]
  return <div className="hero-presence" data-status={status || 'unknown'} aria-label="Current activity and Spotify listening">
    <div className="hero-presence__activity">
      <span className="hero-presence__app" aria-hidden="true">{status === 'working' && appIcon ? <img src={`/icons/stack/${appIcon}.svg`} alt="" width="23" height="23"/> : <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="4" width="18" height="13" rx="3"/><path d="M8 21h8m-4-4v4"/></svg>}</span>
      <div className="hero-presence__copy"><span className="hero-presence__label"><i aria-hidden="true"/> {status ? labels[status] : 'Connecting'}</span><strong>{status === 'working' ? `In ${activity.app}` : status === 'online' ? 'At my desk' : status === 'afk' ? 'Taking a break' : status === 'away' ? 'Stepped away' : status === 'offline' ? 'See you soon' : 'Checking activity…'}</strong></div>
    </div>
    <button className="hero-spotify" data-playing={!!song} data-expanded={expanded} aria-expanded={expanded} aria-label={song ? `Listening to ${song.title} by ${song.artist}. Show song details` : 'Spotify: not listening right now'} onClick={() => setExpanded(value => !value)}>
      <span className="hero-spotify__disc" aria-hidden="true"><span className="hero-spotify__record">{song?.cover && <img src={song.cover} alt="" width="64" height="64"/>}<span className="hero-spotify__shine"/><span className="hero-spotify__hub"/></span><svg className="hero-spotify__logo" width="18" height="18" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#1ed760"/><g fill="none" stroke="#15251b" strokeWidth="1.8" strokeLinecap="round"><path d="M5 9c5-2 9-1 14 1M6 12c4-1.5 8-1 12 1M7 15c3-1 6-.5 10 1"/></g></svg></span>
      <span className="hero-spotify__details"><span className="hero-spotify__caption">{song ? 'On Spotify' : 'Spotify'}</span><strong>{song?.title || 'Not listening right now'}</strong><span className="hero-spotify__artist">{song?.artist || 'A moment of quiet.'}</span></span>
    </button>
  </div>
}
