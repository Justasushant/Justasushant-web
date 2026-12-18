# Spotify Web Player sharing

Spotify Free in Chrome is supported by a narrowly scoped, locally installed extension. Spotify's Personal Web API requires a Premium app owner, so this implementation does not use its API, account tokens, cookies or private endpoints. It reads the visible Now Playing bar only on `https://open.spotify.com/*`. DOM selectors were verified against the actual player on 11 December 2026; changes to Spotify's page structure may require an extension update.

## Local setup

The prepared extension is `%LOCALAPPDATA%/SushantSpotifyBridge`. Open `chrome://extensions`, enable Developer mode, click Load unpacked and select that folder. Refresh the Spotify tab once. Play a song. The extension popup shows connection status and a Share now playing toggle. It does not access or enumerate other tabs and cannot play, pause, or change your music. It has storage permission for the sharing switch and host access to your portfolio for its authenticated update.

`desktop/spotify-bridge/Prepare.ps1` builds that private folder from tracked source and the ignored `.spotify-key.local`. Its `config.js` contains a music-only write key: do not publish or share this folder. The source repository and public website contain no credentials. Vercel stores the matching `SPOTIFY_BRIDGE_KEY` separately from desktop activity credentials.

## Data and expiry

The extension reads only song title, artist, Spotify cover URL and song/album link from the playback bar, plus playing/paused state. It checks every five seconds, posts changes and a twenty-second heartbeat to `/api/spotify`. Pause or missing metadata clears the song; otherwise the record expires after sixty seconds. Covers are restricted to Spotify's `i.scdn.co/image` CDN; links are restricted to Spotify track/album/episode URLs. No browsing history, search text, lyrics, playlists or credentials are read or uploaded. No song history is stored.

`/api/activity` returns the current song alongside desktop status. Pausing the Windows tracker hides both from the public response. The extension has its own independent pause switch too. Ten-second API caching and fifteen-second visible-page polling mean display changes are not instantaneous. Spotify sharing stops when Chrome/Spotify closes or the extension is disabled; stale songs disappear automatically.

## Hero UI

The former Explore Lab / View Projects dock is replaced by the live activity tile and a silent Spotify disc. It rotates only while the API says music is playing, respects reduced motion, expands on hover/keyboard focus and toggles on tap. No audio, Spotify player iframe or playback SDK is loaded. When there is no song, the disc is static and its details say Not listening right now. Unknown connectivity is not presented as a fabricated song.

## Verification

`node scripts/check-activity.mjs` and `node scripts/check-spotify.mjs` check authorization, privacy, URL validation, expiry, pause clearing and merging. Browser checks cover the verified Spotify DOM fixture, desktop/mobile layouts, hover/tap expansion, reduced motion and absence of audio/player elements. Final end-to-end verification requires the user to load the unpacked extension into their own Chrome profile.

Reference: https://developer.spotify.com/personal/documentation/web-api/concepts/access-tiers
