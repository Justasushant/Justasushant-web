// Reads only the visible Spotify playback bar. No cookies, requests, page internals or other tabs.
function readSpotifySong(root) {
  const bar = root.querySelector('[data-testid="now-playing-bar"]')
  const widget = bar?.querySelector('[data-testid="now-playing-widget-v2"], [data-testid="now-playing-widget"]')
  const control = bar?.querySelector('[data-testid="control-button-playpause"]')
  if (!widget || !control) return { playing: false }
  // The button's SVG changes between play/pause independently of Spotify's UI language.
  const path = control.querySelector('path')?.getAttribute('d') || ''
  const label = control.getAttribute('aria-label')?.toLowerCase()
  const playing = label === 'pause' || path === 'M2.7 1a.7.7 0 0 0-.7.7v12.6a.7.7 0 0 0 .7.7h2.6a.7.7 0 0 0 .7-.7V1.7a.7.7 0 0 0-.7-.7zm8 0a.7.7 0 0 0-.7.7v12.6a.7.7 0 0 0 .7.7h2.6a.7.7 0 0 0 .7-.7V1.7a.7.7 0 0 0-.7-.7z'
  if (!playing) return { playing: false }
  const titleLink = widget.querySelector('[data-testid="context-item-link"]')
  const title = titleLink?.textContent?.trim()
  const artist = widget.querySelector('[data-testid="now-playing-widget-v2-byline"], [data-testid="context-item-info-subtitles"]')?.textContent?.trim()
  const cover = widget.querySelector('[data-testid="cover-art-image"]')?.getAttribute('src')
  const href = titleLink?.getAttribute('href')?.split('?')[0]
  if (!title || !artist) return { playing: false }
  return { playing: true, title: title.slice(0, 200), artist: artist.slice(0, 200), cover, url: href?.startsWith('/') ? `https://open.spotify.com${href}` : href }
}

if (typeof module !== 'undefined') module.exports = { readSpotifySong }
