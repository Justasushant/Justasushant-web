# Stable hero font

`public/fonts/sushant-hero.ttf` is a 2.7 KB Google Sans Flex subset for SUSHANT, at weight 850 and roundness 100 — the same settings as the existing hero. It is served locally, preloaded and aliased as Sushant Hero. The name animation waits for the Font Loading API to confirm the face; only then do the letters animate and the portrait entrance follow. No system-font wordmark is shown while the intended face downloads. If the local font itself fails, a single fixed system-font fallback is selected without a later swap.

Source request: https://fonts.googleapis.com/css2?family=Google+Sans+Flex:ROND,wght@100,850&text=SUSHANT&display=block

Google Sans Flex license is saved alongside the asset in `public/fonts/Google-Sans-Flex-OFL.txt`.
