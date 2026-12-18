let last = '', sentAt = 0, pending = false
async function publish() {
  if (pending) return
  const song = readSpotifySong(document)
  const fingerprint = JSON.stringify(song)
  if (last === fingerprint && Date.now() - sentAt < 20000) return
  pending = true
  try {
    const response = await chrome.runtime.sendMessage({ type: 'spotify-song', song })
    if (response?.ok) { last = fingerprint; sentAt = Date.now() }
  } catch { /* Extension was reloaded or disconnected. The server expires old data. */ }
  finally { pending = false }
}
setInterval(publish, 5000)
publish()
