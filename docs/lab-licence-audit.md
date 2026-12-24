# Lab component licence audit

Scope: all 121 catalogue entries at portfolio-live revision 91b11100, plus the four added in this change. 125 entries in the resulting catalogue. The review used the component files, catalogue metadata, original and subsequent Git revisions, vendor imports, copyright headers, public source repositories, registry editions, and demo asset paths. The recorded inspirations reflect the project’s historical metadata. A visual reference or an absence of copied-source markers does not establish an independent legal chain of title; private source and prior authoring material were unavailable.

## Findings and remediation

- React Bits Heatwave, Line Spiral and Liquid Drag had the original rendering pipeline or shader code retained under its [restricted source licence](https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md). Each was replaced with separate Canvas or motion-based implementations while retaining attribution to the visual concept.

- The [Great UI custom licence](https://www.great-ui.com/terms) limits component-library redistribution. Vinyl Album Card has new implementation code shared by the Lab and the Listen Together project card.

- Aceternity’s [licence](https://ui.aceternity.com/licence) limits redistribution of original source, and no separate permissive notice was verified for Raindrop Shader. Replaced it with a Canvas implementation.

- Infinite Image Field and Paper Plane Send retain their MIT upstream notices. Their source licences are available at [Componentry](https://github.com/harshjdhv/componentry/blob/main/LICENSE) and [xevrion/ui-lab](https://github.com/xevrion/ui-lab/blob/main/LICENSE).

- The five Paper Shader wrappers import the Apache-2.0 package without copying its shader source into the component snippets; the distributed package notice and full licence are included. Highlighter imports Rough Notation, whose MIT licence is included.

- Removed the user-supplied cat image with no verified origin from current Lab assets and replaced game cover demo art and Unsplash URLs, including a premium URL, with existing portfolio poster art and the credited public-domain console photographs. The component code licence does not extend to portfolio branding and screenshots. The separate games gallery on the portfolio homepage is outside the Lab component audit.

- The four new additions were retrieved from the authors’ own registry or repository, and retain exact upstream notices and credits. The 21st listings are linked visibly. Their preview media and catalogue descriptions were not copied.

- Historical Git revisions and deployments can still contain earlier versions. This change does not rewrite shared Git history or remove prior deployments. If retrospective removal is required, it needs a separate approved history/deployment cleanup.

## Proposed additions

| Component | Source licence and decision |
|---|---|
| Thruster Button | [Apache-2.0 — Evil Buttons](https://github.com/radiumcoders/evil-buttons/blob/main/LICENSE); added |
| Progress Fold Button | [MIT — GodUI](https://github.com/LucasBassetti/godui/blob/main/LICENSE); added |
| Bubble Up Button | [MIT — Sona UI](https://github.com/Dinil-Thilakarathne/sona-ui/blob/master/LICENSE); added |
| Ripple Tank | [MIT — Vitrine](https://github.com/ham7a311/Vitrine/blob/main/LICENSE); added |
| Koi Pond | 21st listed MIT; [Louis Studios direct licence](https://louisstudios.dev/license) restricts reuse. Separate marketplace source edition not independently retrieved; held. |
| Plug Button | 21st listed MIT; [movin.design direct licence](https://movin.design/components/licence/) restricts component-library redistribution. Exact marketplace edition not independently verified; held. |
| Depot Order, Parachute Download | 21st listed MIT; [Code and Chill direct terms](https://codeandchill.store/faq) restrict library redistribution. Exact marketplace editions not independently verified; held. |
| Recursive Erosion | 21st listed MIT; [ThreeUI licensing terms](https://threeui.com/terms) for the exact source could not be independently verified; held. |
| Gooey Delete Confirm, Dusk Leaf Shadow, Raked Sand Garden, Asteroid Belt Planet, Interactive Ink Shader | 21st listed MIT; exact component directories exist in the [author’s public repository](https://github.com/Kedhareswer/21stdev-my-components), but the repository has no independently identifiable source licence. Held. |
| Venom Button, Woven Glass Button, Chrome Keycap Button, ASCII Fluid Field, Gilded Marble Wallpaper, Cosmic Doom | 21st listed MIT; the exact author-provided source licence was not independently verified; held. |

Marketplace terms: [21st.dev](https://21st.dev/terms) requires visible original component links and separately restricts reuse of its media and metadata.

## Entry-by-entry inventory

The licence column applies to current copyable code. Dependency obligations are stated separately. Original implementation classifications are based on current project source and recorded history rather than assurances about every external work.

| Slug | Category | Current code provenance | Licence | Reference/credit | Original introduction commit |
|---|---|---|---|---|---|
| aurora | Backgrounds | Lab implementation; visual reference only | MIT | [Aceternity UI](https://ui.aceternity.com/components) | ba9c1cb5 |
| dither-wave | Backgrounds | Lab implementation; visual reference only | MIT | [React Bits Pro · original interpretation](https://pro.reactbits.dev) | b4a7aafc |
| dot-grid | Backgrounds | Lab implementation; visual reference only | MIT | [React Bits](https://reactbits.dev) | ba9c1cb5 |
| flickering-grid | Backgrounds | Lab implementation; visual reference only | MIT | [Magic UI](https://magicui.design/docs/components) | ba9c1cb5 |
| flow-field | Backgrounds | Lab implementation; visual reference only | MIT | [React Bits](https://reactbits.dev) | ba9c1cb5 |
| fluted-glass | Backgrounds | Lab wrapper; Paper Shaders · Apache-2.0 | MIT | [Paper Shaders](https://shaders.paper.design/fluted-glass) | b4a7aafc |
| grain-gradient | Backgrounds | Lab implementation; visual reference only | MIT | [Skiper UI](https://skiper-ui.com) | ba9c1cb5 |
| grid-beams | Backgrounds | Lab implementation; visual reference only | MIT | [Aceternity UI](https://ui.aceternity.com/components) | ba9c1cb5 |
| heatwave | Backgrounds | Independent implementation; visual reference only | MIT | [React Bits · Heatwave](https://reactbits.dev/backgrounds/heatwave) | rewritten 2026-12-24 |
| hover-grid | Backgrounds | Lab implementation; visual reference only | MIT | [Aceternity UI](https://ui.aceternity.com/components) | ba9c1cb5 |
| line-spiral | Backgrounds | Independent implementation; visual reference only | MIT | [React Bits · Line Spiral](https://reactbits.dev/backgrounds/line-spiral) | rewritten 2026-12-24 |
| liquid-metal | Backgrounds | Lab wrapper; Paper Shaders · Apache-2.0 | MIT | [Paper Shaders](https://shaders.paper.design/liquid-metal) | b4a7aafc |
| matrix-rain | Backgrounds | Lab implementation; visual reference only | MIT | [React Bits](https://reactbits.dev) | ba9c1cb5 |
| meteors | Backgrounds | Lab implementation; visual reference only | MIT | [Aceternity UI](https://ui.aceternity.com/components) | ba9c1cb5 |
| raindrop-shader | Backgrounds | Independent implementation; visual reference only | MIT | [Aceternity UI](https://ui.aceternity.com/components/raindrop-shader) | rewritten 2026-12-24 |
| ripple-tank | Backgrounds | Permissive upstream source | MIT | [Vitrine · Hamza Al-Bulushi](https://21st.dev/@ham7a311/components/ripple-tank/paper-theme) | New in this audit |
| silk-ridges | Backgrounds | Independent implementation; visual reference only | MIT | [React Bits Pro · Glowing Ridges](https://pro.reactbits.dev/docs/components/glowing-ridges) | added 2026-12-24 |
| smoke-ring | Backgrounds | Lab wrapper; Paper Shaders · Apache-2.0 | MIT | [Paper Shaders](https://shaders.paper.design/smoke-ring) | b4a7aafc |
| speed-lines | Backgrounds | Lab implementation; visual reference only | MIT | Sushant Sharma · Lab implementation | 9083ab9b |
| starfield-warp | Backgrounds | Lab implementation; visual reference only | MIT | [React Bits](https://reactbits.dev) | ba9c1cb5 |
| stipple-gradient | Backgrounds | Lab implementation; visual reference only | MIT | [React Bits Pro · original interpretation](https://pro.reactbits.dev) | b4a7aafc |
| water | Backgrounds | Lab wrapper; Paper Shaders · Apache-2.0 | MIT | [Paper Shaders](https://shaders.paper.design/water) | b4a7aafc |
| brutal-button | Buttons | Lab implementation; visual reference only | MIT | [uiverse.io](https://uiverse.io) | ba9c1cb5 |
| bubble-up-button | Buttons | Permissive upstream source | MIT | [Sona UI · Dinil Thilakarathne](https://dev.21st.dev/@sona-ui/components/sona-bubble-up-button) | New in this audit |
| comic-button | Buttons | Lab implementation; visual reference only | MIT | Sushant Sharma · Lab implementation | 9083ab9b |
| confetti-button | Buttons | Lab implementation; visual reference only | MIT | [Magic UI](https://magicui.design/docs/components) | ba9c1cb5 |
| copy-button | Buttons | Lab implementation; visual reference only | MIT | [shadcn/ui](https://ui.shadcn.com/docs/components) | ba9c1cb5 |
| distorted-button | Buttons | Lab implementation; visual reference only | MIT | [Codrops](https://tympanus.net/Development/DistortedButtonEffects/) | b4a7aafc |
| fireworks-button | Buttons | Lab implementation; visual reference only | MIT | Sushant Sharma · Lab implementation | 9083ab9b |
| glow-border-button | Buttons | Lab implementation; visual reference only | MIT | [uiverse.io](https://uiverse.io) | ba9c1cb5 |
| heart-button | Buttons | Lab implementation; visual reference only | MIT | [uiverse.io](https://uiverse.io) | 9083ab9b |
| hold-button | Buttons | Lab implementation; visual reference only | MIT | [Skiper UI](https://skiper-ui.com) | ba9c1cb5 |
| liquid-button | Buttons | Lab implementation; visual reference only | MIT | [uiverse.io](https://uiverse.io) | 9083ab9b |
| magnetic-button | Buttons | Lab implementation; visual reference only | MIT | [React Bits](https://reactbits.dev) | ba9c1cb5 |
| manga-button | Buttons | Lab implementation; visual reference only | MIT | Sushant Sharma · Lab implementation | 9083ab9b |
| paper-plane-send | Buttons | Permissive upstream source | MIT | [xevrion · MIT](https://lab.xevrion.dev/lab/send-button) | 03fbf819 |
| particle-disintegration | Buttons | Lab implementation; visual reference only | MIT | [Codrops](https://tympanus.net/Development/ParticleEffectsButtons/) | b4a7aafc |
| pixel-button | Buttons | Lab implementation; visual reference only | MIT | Sushant Sharma · Lab implementation | 9083ab9b |
| pixel-prompt-button | Buttons | Lab implementation; visual reference only | MIT | [Aceternity UI · original interpretation](https://ui.aceternity.com/interactions/pixel-prompt-button) | 03fbf819 |
| progress-fold-button | Buttons | Permissive upstream source | MIT | [GodUI · Lucas Bassetti](https://21st.dev/@lucasbassetti/components/progress-fold-button/loading-progress) | New in this audit |
| ripple-button | Buttons | Lab implementation; visual reference only | MIT | [Magic UI](https://magicui.design/docs/components) | ba9c1cb5 |
| shimmer-button | Buttons | Lab implementation; visual reference only | MIT | [Magic UI](https://magicui.design/docs/components) | ba9c1cb5 |
| slide-fill-button | Buttons | Lab implementation; visual reference only | MIT | [uiverse.io](https://uiverse.io) | ba9c1cb5 |
| smoky-button | Buttons | Independent implementation; visual reference only | MIT | [21st.dev · Smoky Button by LRan](https://21st.dev/@lran1028/components/smoky-button) | added 2026-12-24 |
| sparkle-button | Buttons | Lab implementation; visual reference only | MIT | [uiverse.io](https://uiverse.io) | ba9c1cb5 |
| spring-toggle | Buttons | Lab implementation; visual reference only | MIT | [uiverse.io](https://uiverse.io) | ba9c1cb5 |
| text-roll-button | Buttons | Lab implementation; visual reference only | MIT | [Skiper UI](https://skiper-ui.com) | ba9c1cb5 |
| thruster-button | Buttons | Permissive upstream source | Apache-2.0 | [Evil Buttons · Radium Coders](https://21st.dev/@radiumcoders/components/thruster-button) | New in this audit |
| border-beam-card | Cards | Lab implementation; visual reference only | MIT | [Magic UI](https://magicui.design/docs/components) | ba9c1cb5 |
| chat-loop | Cards | Lab implementation; visual reference only | MIT | [Skiper UI](https://skiper-ui.com) | c22faf72 |
| deploy-loop | Cards | Lab implementation; visual reference only | MIT | [Skiper UI](https://skiper-ui.com) | c22faf72 |
| expand-panels | Cards | Lab implementation; visual reference only | MIT | [uiverse.io](https://uiverse.io) | ba9c1cb5 |
| flip-card | Cards | Lab implementation; visual reference only | MIT | [uiverse.io](https://uiverse.io) | ba9c1cb5 |
| focus-cards | Cards | Lab implementation; visual reference only | MIT | [Aceternity UI](https://ui.aceternity.com/components) | ba9c1cb5 |
| folder-card | Cards | Lab implementation; visual reference only | MIT | [uiverse.io](https://uiverse.io) | ba9c1cb5 |
| glass-card | Cards | Lab implementation; visual reference only | MIT | [uiverse.io](https://uiverse.io) | ba9c1cb5 |
| spotlight-card | Cards | Lab implementation; visual reference only | MIT | [Aceternity UI](https://ui.aceternity.com/components) | ba9c1cb5 |
| stack-cards | Cards | Lab implementation; visual reference only | MIT | [React Bits](https://reactbits.dev) | ba9c1cb5 |
| terminal-loop | Cards | Lab implementation; visual reference only | MIT | [Magic UI](https://magicui.design/docs/components) | ba9c1cb5 |
| tilt-card | Cards | Lab implementation; visual reference only | MIT | [Aceternity UI](https://ui.aceternity.com/components) | ba9c1cb5 |
| vinyl-album-card | Cards | Independent replacement | MIT | [Great UI · Saurabh Sharma](https://21st.dev/@saurabh-2607/components/great-ui-vinyl-album-card) | 03fbf819 |
| android | Devices | Lab implementation; visual reference only | MIT | [Magic UI](https://magicui.design/docs/components/android) | b4a7aafc |
| iphone | Devices | Lab implementation; visual reference only | MIT | [Magic UI](https://magicui.design/docs/components/iphone) | b4a7aafc |
| safari | Devices | Lab implementation; visual reference only | MIT | [Magic UI](https://magicui.design/docs/components/safari) | b4a7aafc |
| accordion | Elements | Lab implementation; visual reference only | MIT | [shadcn/ui](https://ui.shadcn.com/docs/components) | ba9c1cb5 |
| animated-tabs | Elements | Lab implementation; visual reference only | MIT | [Aceternity UI](https://ui.aceternity.com/components) | ba9c1cb5 |
| avatar-stack | Elements | Lab implementation; visual reference only | MIT | [Aceternity UI](https://ui.aceternity.com/components) | ba9c1cb5 |
| check-list | Elements | Lab implementation; visual reference only | MIT | Sushant Sharma · Lab implementation | 9083ab9b |
| command-palette | Elements | Lab implementation; visual reference only | MIT | [shadcn/ui](https://ui.shadcn.com/docs/components) | ba9c1cb5 |
| dock | Elements | Lab implementation; visual reference only | MIT | [Magic UI](https://magicui.design/docs/components) | ba9c1cb5 |
| rating | Elements | Lab implementation; visual reference only | MIT | [uiverse.io](https://uiverse.io) | ba9c1cb5 |
| toast-stack | Elements | Lab implementation; visual reference only | MIT | [shadcn/ui](https://ui.shadcn.com/docs/components) | ba9c1cb5 |
| columns-footer | Footers | Lab implementation; visual reference only | MIT | Sushant Sharma · Lab implementation | 9083ab9b |
| marquee-footer | Footers | Lab implementation; visual reference only | MIT | Sushant Sharma · Lab implementation | 9083ab9b |
| reveal-footer | Footers | Lab implementation; visual reference only | MIT | Sushant Sharma · Lab implementation | 9083ab9b |
| burn-carousel | Galleries | Lab implementation; visual reference only | MIT | [Aceternity UI · original interpretation](https://ui.aceternity.com/interactions/burn-carousel) | 03fbf819 |
| infinite-image-field | Galleries | Permissive upstream source | MIT | [Componentry · Harsh Jadhav](https://21st.dev/@harshjadhavconnect/components/infinite-image-field) | 03fbf819 |
| liquid-drag | Galleries | Original component, demo only; code not redistributed | MIT + Commons Clause | [React Bits · David Haz](https://reactbits.dev/components/liquid-drag) | restored 2026-12-24 |
| bars-loader | Loaders | Lab implementation; visual reference only | MIT | [uiverse.io](https://uiverse.io) | ba9c1cb5 |
| cube-loader | Loaders | Lab implementation; visual reference only | MIT | [uiverse.io](https://uiverse.io) | ba9c1cb5 |
| dots-loader | Loaders | Lab implementation; visual reference only | MIT | [uiverse.io](https://uiverse.io) | ba9c1cb5 |
| grid-loader | Loaders | Lab implementation; visual reference only | MIT | [uiverse.io](https://uiverse.io) | ba9c1cb5 |
| infinity-loader | Loaders | Lab implementation; visual reference only | MIT | [uiverse.io](https://uiverse.io) | ba9c1cb5 |
| manga-loader | Loaders | Lab implementation; visual reference only | MIT | Sushant Sharma · Lab implementation | 9083ab9b |
| morph-loader | Loaders | Lab implementation; visual reference only | MIT | [uiverse.io](https://uiverse.io) | ba9c1cb5 |
| orbit-loader | Loaders | Lab implementation; visual reference only | MIT | [uiverse.io](https://uiverse.io) | ba9c1cb5 |
| pulse-loader | Loaders | Lab implementation; visual reference only | MIT | [uiverse.io](https://uiverse.io) | ba9c1cb5 |
| ring-loader | Loaders | Lab implementation; visual reference only | MIT | [uiverse.io](https://uiverse.io) | ba9c1cb5 |
| text-loader | Loaders | Lab implementation; visual reference only | MIT | [uiverse.io](https://uiverse.io) | ba9c1cb5 |
| closing-scene | Scenes | Lab implementation; visual reference only | MIT | [Taste Skill](https://www.tasteskill.dev) | 65a1a31c |
| scroll-drum | Scenes | Lab implementation; visual reference only | MIT | [Taste Skill](https://www.tasteskill.dev) | 65a1a31c |
| blur-in-text | Text | Lab implementation; visual reference only | MIT | [Magic UI](https://magicui.design/docs/components) | ba9c1cb5 |
| flashlight-text | Text | Lab implementation; visual reference only | MIT | [Skiper UI](https://skiper-ui.com) | ba9c1cb5 |
| glitch-text | Text | Lab implementation; visual reference only | MIT | [React Bits](https://reactbits.dev) | ba9c1cb5 |
| gradient-text | Text | Lab implementation; visual reference only | MIT | [React Bits](https://reactbits.dev) | ba9c1cb5 |
| highlight-text | Text | Lab implementation; visual reference only | MIT | [Aceternity UI](https://ui.aceternity.com/components) | ba9c1cb5 |
| highlighter | Text | Lab wrapper; Rough Notation · MIT | MIT | [Magic UI](https://magicui.design/docs/components/highlighter) | b4a7aafc |
| liquid-text | Text | Lab wrapper; Paper Shaders · Apache-2.0 | MIT | [Paper Shaders](https://shaders.paper.design/liquid-metal) | b4a7aafc |
| manga-text | Text | Lab implementation; visual reference only | MIT | Sushant Sharma · Lab implementation | 9083ab9b |
| marquee-text | Text | Lab implementation; visual reference only | MIT | [Magic UI](https://magicui.design/docs/components) | ba9c1cb5 |
| morphing-text | Text | Lab implementation; visual reference only | MIT | [Magic UI](https://magicui.design/docs/components/morphing-text) | b4a7aafc |
| number-ticker | Text | Lab implementation; visual reference only | MIT | [Magic UI](https://magicui.design/docs/components) | ba9c1cb5 |
| scramble-text | Text | Lab implementation; visual reference only | MIT | [React Bits](https://reactbits.dev) | ba9c1cb5 |
| shiny-text | Text | Lab implementation; visual reference only | MIT | [React Bits](https://reactbits.dev) | ba9c1cb5 |
| spider-sense-text | Text | Lab implementation; visual reference only | MIT | Sushant Sharma · Lab implementation | 9083ab9b |
| split-flap | Text | Lab implementation; visual reference only | MIT | Sushant Sharma · Lab implementation | 9083ab9b |
| typewriter | Text | Lab implementation; visual reference only | MIT | [Aceternity UI](https://ui.aceternity.com/components) | ba9c1cb5 |
| wavy-text | Text | Lab implementation; visual reference only | MIT | [Magic UI](https://magicui.design/docs/components) | ba9c1cb5 |
| word-rotate | Text | Lab implementation; visual reference only | MIT | [Magic UI](https://magicui.design/docs/components) | ba9c1cb5 |
| blur-switch | Transitions | Lab implementation; visual reference only | MIT | [Skiper UI](https://skiper-ui.com) | ba9c1cb5 |
| book-flip | Transitions | Lab implementation; visual reference only | MIT | [Skiper UI](https://skiper-ui.com) | ba9c1cb5 |
| circle-reveal | Transitions | Lab implementation; visual reference only | MIT | [Skiper UI](https://skiper-ui.com) | ba9c1cb5 |
| cube-rotate | Transitions | Lab implementation; visual reference only | MIT | [Skiper UI](https://skiper-ui.com) | ba9c1cb5 |
| depth-zoom | Transitions | Lab implementation; visual reference only | MIT | Sushant Sharma · Lab implementation | 9083ab9b |
| diagonal-switch | Transitions | Lab implementation; visual reference only | MIT | Sushant Sharma · Lab implementation | 9083ab9b |
| glitch-switch | Transitions | Lab implementation; visual reference only | MIT | [Skiper UI](https://skiper-ui.com) | ba9c1cb5 |
| horizontal-scroll | Transitions | Lab implementation; visual reference only | MIT | [Skiper UI](https://skiper-ui.com) | ba9c1cb5 |
| mosaic-switch | Transitions | Lab implementation; visual reference only | MIT | [Skiper UI](https://skiper-ui.com) | ba9c1cb5 |
| panel-switch | Transitions | Lab implementation; visual reference only | MIT | Sushant Sharma · Lab implementation | 9083ab9b |
| parallax-scroll | Transitions | Lab implementation; visual reference only | MIT | [Aceternity UI](https://ui.aceternity.com/components) | ba9c1cb5 |
| snap-scroll | Transitions | Lab implementation; visual reference only | MIT | [Skiper UI](https://skiper-ui.com) | ba9c1cb5 |
| split-reveal | Transitions | Lab implementation; visual reference only | MIT | [Skiper UI](https://skiper-ui.com) | ba9c1cb5 |
| stack-scroll | Transitions | Lab implementation; visual reference only | MIT | [Aceternity UI](https://ui.aceternity.com/components) | ba9c1cb5 |
| swing-switch | Transitions | Lab implementation; visual reference only | MIT | [Skiper UI](https://skiper-ui.com) | ba9c1cb5 |
| tear-reveal | Transitions | Lab implementation; visual reference only | MIT | [Kimi K3.1 Pro blog](https://www.kimi.ai/blog/kimi-k3-1-pro) | 555437ef |
| tear-switch | Transitions | Lab implementation; visual reference only | MIT | Sushant Sharma · Lab implementation | 9083ab9b |
| zoom-switch | Transitions | Lab implementation; visual reference only | MIT | [Skiper UI](https://skiper-ui.com) | ba9c1cb5 |



## Verification

All 125 current source files were found and formatted to both TSX and JSX. Imported upstream source notices survived both transformations. Current source contains no unverified Lab cat, game-cover or premium Unsplash paths. The affected previews and four new components were checked in a real Chromium browser at desktop and mobile widths; code copy and interaction checks passed. The current licence texts are available at [public/lab-licenses.txt](../public/lab-licenses.txt).

## Update, 2026-12-24

Heatwave and Line Spiral were rewritten as new WebGL shaders, and Silk Ridges and Smoky Button were added (127 entries). Only the public demos of the components named in the table were looked at, for the idea and the movement. Their source was not opened or copied. Each version has its own maths, palette, controls and additions: embers and a source direction for Heatwave, a tilted disc with separate comet tails for Line Spiral, and a cursor lamp with satin shading for Silk Ridges.

Liquid Drag went back to the original React Bits component at the owner's request. The React Bits licence allows using a component as part of a website but not redistributing it, so the Lab shows a live demo only: the page has no Code tab, the source is left out of the build's copyable sources, and visitors are sent to the official page.

Raindrop Shader was rewritten as a rain simulation drawn with WebGL, with its own street scene (`public/images/scenes/rainy-street.webp`, drawn for this site). Smoky Button follows the idea of the 21st.dev button (smoke at one end of a pill) with its own shader, palette, arrow and click effect.
