import { key } from './config.js'

chrome.runtime.onMessage.addListener((message, sender, respond) => {
  if (message?.type !== 'spotify-song' || !sender.tab || !sender.url?.startsWith('https://open.spotify.com/')) return false
  ;(async () => {
    const { paused } = await chrome.storage.local.get('paused')
    if (paused) return respond({ ok: true })
    try {
      const response = await fetch('https://sushant.coneiz.com/api/spotify', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` }, body: JSON.stringify(message.song), signal: AbortSignal.timeout(7000) })
      await chrome.storage.local.set({ lastResult: response.ok ? 'Connected' : `Connection error (${response.status})` })
      respond({ ok: response.ok })
    } catch { await chrome.storage.local.set({ lastResult: 'Connection unavailable' }); respond({ ok: false }) }
  })()
  return true
})

chrome.runtime.onMessage.addListener((message, sender, respond) => {
  if (message?.type !== 'pause-sharing' || sender.tab || sender.id !== chrome.runtime.id) return false
  ;(async () => {
    await chrome.storage.local.set({ paused: !!message.paused })
    if (message.paused) {
      try { await fetch('https://sushant.coneiz.com/api/spotify', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` }, body: JSON.stringify({ playing: false }), signal: AbortSignal.timeout(7000) }) } catch { /* TTL clears unreachable stale state. */ }
    }
    respond({ ok: true })
  })()
  return true
})
