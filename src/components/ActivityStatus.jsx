import { useEffect, useState } from 'react'

const labels = { online: 'Online', working: 'Working', afk: 'AFK', away: 'Away', offline: 'Offline' }

export default function ActivityStatus() {
  const [activity, setActivity] = useState(null)
  useEffect(() => {
    let disposed = false, controller
    async function refresh() {
      if (document.hidden) return
      controller?.abort()
      controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 7000)
      try {
        const response = await fetch('/api/activity', { signal: controller.signal })
        if (!response.ok) throw new Error('Unavailable')
        const value = await response.json()
        if (!disposed) setActivity(value.status in labels ? value : null)
      } catch { if (!disposed) setActivity(null) }
      finally { clearTimeout(timeout) }
    }
    refresh()
    const interval = setInterval(refresh, 15000)
    document.addEventListener('visibilitychange', refresh)
    return () => { disposed = true; controller?.abort(); clearInterval(interval); document.removeEventListener('visibilitychange', refresh) }
  }, [])
  const stale = activity?.updatedAt && Date.now() - Date.parse(activity.updatedAt) > 90000
  const status = stale ? 'offline' : activity?.status
  return <div className="activity-status" data-status={status || 'unknown'} aria-label="Current desktop activity">
    <span className="activity-status__dot" aria-hidden="true" />
    <span>{status ? labels[status] : 'Status unavailable'}{status === 'working' && activity.app ? ` · ${activity.app}` : ''}</span>
    <span className="activity-status__caption">right now</span>
  </div>
}
