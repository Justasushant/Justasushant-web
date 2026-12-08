# Profile artwork

The Lab and Open Source character illustrations were generated from Sushant's supplied avatar, preserving his illustrated likeness. Revised using the built-in image generation tool: both have relaxed arms with no visible hands or props. The Lab has a normal friendly expression; Open Source has an awkward open laugh and a blue cartoon sweat drop. Optimized transparent WebP files are `public/images/character-lab.webp` and `public/images/character-opensource.webp`.

Game covers are publisher artwork served by Steam's public store CDN, using the app IDs in `src/data/games.js`. `scripts/prepare-game-art.mjs` downloads and optimizes those covers. Assassin’s Creed II uses app 33230; original San Andreas uses app 12120. Minecraft uses official key art from https://www.minecraft.net/content/dam/minecraftnet/games/minecraft/key-art/Hero-Image_Vanilla_Standard_1200x675.jpg. Most Wanted (2005) uses its original EA box art, sourced from https://en.wikipedia.org/wiki/Need_for_Speed:_Most_Wanted_(2005_video_game). VALORANT and the Instagram, WhatsApp and Discord icons are from Iconify's Simple Icons collection. Artwork and trademarks belong to their respective owners; no endorsement is implied.

The Instagram chooser links to `justasushant` (Personal) and `sushant.coneiz` (Secondary). These are local portfolio preview cards, not live Instagram embeds or fetched profile data.

## Compact game logos

The About logo strip and searchable gallery use separate transparent logos under `public/images/games/logos`, rather than cropped cover art. Most come from the publisher-supplied Steam `logo.png` asset for each app ID. Minecraft uses its official minecraft.net header wordmark, and VALORANT uses its Simple Icons mark. The original Assassin’s Creed and Revelations logos are from their Wikimedia Commons file pages. The Amazing Spider-Man (2012), The Amazing Spider-Man 2 (2014), and Most Wanted (2005) use their original clear logos sourced from their LaunchBox game image entries. Light backgrounds are used for dark logos to preserve contrast without changing their artwork.

- https://commons.wikimedia.org/wiki/File:Assassin%27s_Creed_logo.svg
- https://commons.wikimedia.org/wiki/File:Assassin%27s_Creed_Revelations_logo.svg
- https://gamesdb.launchbox-app.com/games/images/10455-the-amazing-spider-man
- https://gamesdb.launchbox-app.com/games/images/18975-the-amazing-spider-man-2
- https://gamesdb.launchbox-app.com/games/images/4563-need-for-speed-most-wanted
