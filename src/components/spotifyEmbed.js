let pending

export function loadSpotifyEmbed() {
  if (pending) return pending
  pending = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    const timer = window.setTimeout(() => { pending = null; reject(new Error('Spotify did not load')) }, 15000)
    window.onSpotifyIframeApiReady = api => { clearTimeout(timer); resolve(api) }
    script.src = 'https://open.spotify.com/embed/iframe-api/v1'
    script.async = true
    script.onerror = () => { clearTimeout(timer); pending = null; script.remove(); reject(new Error('Spotify is unavailable')) }
    document.body.append(script)
  })
  return pending
}
