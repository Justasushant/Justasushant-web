# Background music

The top-right music-note button opens a custom keyboard-accessible track picker. Champagne Coast (Intense) - Piano Version by Egemen Piano is the default. Other choices are Dimensions (original instrumental score), and piano versions of Impostor Syndrome, Sailor Song, Golden Brown and Beanie. Spotify catalog metadata, artwork and source links are in `src/data/music.js`.

Spotify's official iFrame API loads on arrival and attempts playback after the embed is ready. Audible autoplay is subject to browser and Spotify restrictions; the visible embed and site play/pause button allow manual playback. No playback is attempted inside the embedded portfolio preview in terminal mode. The player stays mounted across internal navigation and while the panel is collapsed; changing tracks destroys the old controller before loading the next one.

The user chose the official Spotify player with device-level volume after discussing the lack of a set-volume method in the embed API. No fake volume slider is provided. No recordings are downloaded, extracted, hosted or republished. Full playback versus previews and regional availability are controlled by Spotify.

References:
- https://developer.spotify.com/documentation/embeds/references/iframe-api
- https://developer.spotify.com/documentation/embeds/tutorials/creating-an-embed
