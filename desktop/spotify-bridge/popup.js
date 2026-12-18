const checkbox = document.getElementById('sharing')
chrome.storage.local.get(['paused', 'lastResult']).then(({ paused, lastResult }) => {
  checkbox.checked = !paused
  document.getElementById('connection').textContent = lastResult || 'Open Spotify and play a song to connect.'
})
checkbox.addEventListener('change', () => chrome.runtime.sendMessage({ type: 'pause-sharing', paused: !checkbox.checked }))
