# Hero avatar asset

Created with the built-in image generation tool from the portrait supplied by Sushant.
The original illustrated likeness was retained while removing the blue and black background.

Project assets:
- `public/images/sushant-avatar.webp` (1100 px, alpha transparency)
- `public/images/sushant-avatar-mobile.webp` (600 px, alpha transparency)

## Edit prompt

Edit target: the provided illustrated portrait of Sushant wearing clear glasses and a black shirt. Create a clean transparent-background cutout for a portfolio website hero. Preserve the exact likeness, face, expression, hairstyle, clear glasses, original head tilt, black shirt, textured ink illustration style and skin tones. Remove ALL blue brushstrokes and ALL black background outside the person's silhouette. Keep the fine pale contour highlights on the hair and shoulders. Do not change the face or redraw a different person. Keep the complete head, shoulders and torso down to the original bottom crop, portrait centered, small transparent margin above hair. Genuine alpha transparency, no shadow, no backdrop, no text, no checkerboard baked into pixels. Output one isolated portrait asset.


## Cursor-driven gaze variants

Six additional variants were generated using the built-in image generation tool on December 8, 2026.
Files: `public/images/gaze/{left,right,up,down,up-left,up-right}.webp`.
Each is 1000 × 1000 pixels with alpha transparency. The hero blends only the eye regions over the original portrait to keep all other features still.
Touch and reduced-motion devices retain the original portrait and do not request these six files.

### Shared edit prompt

Edit ONLY the irises and pupils of both eyes in this exact transparent portrait. This is one frame of a cursor-following gaze sequence, so the canvas, head position, hair, glasses, brows, skin, nose, mouth, smile, neck, torso, black shirt, silhouette, texture and ALL pixels outside the eyes must stay perfectly aligned with the input. Do not rotate or move the head. Do not enlarge eyes or open mouth. Preserve natural realistic eye whites, dark brown irises and glasses reflections. Keep original 1254x1254 square framing, exact pose and genuine alpha transparency; no background, no text. Direction: both eyes are looking [DIRECTION]. Make the gaze direction unmistakable but anatomically natural. Keep the face otherwise completely unchanged.

Direction substitutions: image-left (the viewer's left); image-right (the viewer's right); straight upward; straight downward; diagonally upward toward image-left; diagonally upward toward image-right.


## Fifteen-frame smooth gaze update

The active sequence is a 5 × 3 grid: five horizontal gaze positions at upper, middle and lower heights, including the original forward-facing portrait. Nine new eye-only edits were generated with the built-in image generation tool. All five lower views were regenerated with coordinated pupils and gently lowered eyelids; the old exaggerated downward frame is no longer used.

Runtime uses bilinear blending of the four nearest samples plus a short time-based follow, and stops its animation loop when settled. Eye masks keep the rest of the portrait steady. Files are saved in `public/images/gaze/` and the original center is `public/images/sushant-avatar.webp`.

### New edit prompt prefix

Precise eye-only edit of the supplied transparent illustrated portrait. Keep exact 1254x1254 framing and all composition unchanged. Preserve the person's identity, exact hairstyle and every hair edge, head tilt, glasses and reflections, eyebrows, nose, smile, skin texture, neck, shirt, shoulders, and genuine transparent alpha background. This is a tightly registered frame in a gaze animation: change ONLY irises, pupils and the minimum necessary eyelid shape; do not move the head or alter expression. Both dark brown eyes must track the same target naturally. No new objects, no text, no background. Eye direction:

### Direction prompts

- **up-left-soft**: a gentle upward glance with a SMALL shift toward the viewer's left, halfway between looking straight up and looking up-left.
- **up-right-soft**: a gentle upward glance with a SMALL shift toward the viewer's right, halfway between looking straight up and looking up-right.
- **left-soft**: a SMALL horizontal glance toward the viewer's left, halfway between the original forward gaze and a leftward glance.
- **right-soft**: a SMALL horizontal glance toward the viewer's right, halfway between the original forward gaze and a rightward glance.
- **down-v2**: a GENTLE downward glance, looking at something just below the camera, about 10 degrees down. BOTH upper eyelids lower slightly naturally along with the pupils. The lower lids partially cover the bottom of the irises. Keep the pupils parallel, with no inward convergence. No bulging eyes, no oversized white crescent above the irises, no wide-open eyes, no cartoon stare.
- **down-left**: a GENTLE downward glance about 10 degrees down and 15 degrees toward the viewer's left. Both irises aim in the same screen direction, no crossing. Let the upper lids lower slightly and the lower lids partly cover the irises. No bulging or exaggerated eye whites.
- **down-left-soft**: a GENTLE downward glance about 10 degrees down and just 7 degrees toward the viewer's left. Both pupils parallel and coordinated, upper eyelids gently lowered, lower eyelids covering the lower iris edge. No cross-eyed stare and no extra exposed sclera.
- **down-right-soft**: a GENTLE downward glance about 10 degrees down and just 7 degrees toward the viewer's right. Both pupils parallel and coordinated, upper eyelids gently lowered, lower eyelids covering the lower iris edge. No cross-eyed stare and no extra exposed sclera.
- **down-right**: a GENTLE downward glance about 10 degrees down and 15 degrees toward the viewer's right. Both irises aim in the same screen direction, no crossing. Let the upper lids lower slightly and the lower lids partly cover the irises. No bulging or exaggerated eye whites.


## Twenty-five-frame gaze and hair interaction

Ten more intermediate eye images were generated with the built-in image tool, bringing the active sequence to a 5-by-5 grid (24 directional assets plus the original center). New files: `public/images/gaze/high-{left,left-soft,center,right-soft,right}.webp` and `public/images/gaze/low-{left,left-soft,center,right-soft,right}.webp`.

The gaze uses normalized blending and a short time-based follow. Click, tap or keyboard-activate the hair to run a 1.5-second localized wave. The hair mask is `public/images/hair-wave-mask.svg`; it preserves the rest of the portrait. The displacement filter is removed after settling, and reduced motion disables the wave.

### New generation prompt

Eye-only edit of this EXACT transparent illustrated portrait. Preserve exact 1254x1254 framing, position, silhouette, head angle, hair, clear glasses, brows, face, smile, shirt, skin texture and all non-eye pixels. For an animation in-between frame, change ONLY pupils, irises and a minimal natural eyelid adjustment. Both dark brown pupils point to the SAME target, remain parallel with no inward convergence. Retain believable iris size. No wide eyes, no bulging, no exaggerated eye whites, no cartoon stare, no head rotation, no expression change. Transparent alpha background, no text. Gaze:

Direction substitutions:
- **high-left**: a very gentle 5-degree upward glance combined with 15 degrees toward image-left.
- **high-left-soft**: a very gentle 5-degree upward glance combined with 7 degrees toward image-left.
- **high-center**: a very gentle 5-degree upward glance combined with straight ahead horizontally.
- **high-right-soft**: a very gentle 5-degree upward glance combined with 7 degrees toward image-right.
- **high-right**: a very gentle 5-degree upward glance combined with 15 degrees toward image-right.
- **low-left**: a very gentle 5-degree downward glance, upper eyelids lowered naturally by a tiny amount and lower eyelids slightly covering the iris edge combined with 15 degrees toward image-left.
- **low-left-soft**: a very gentle 5-degree downward glance, upper eyelids lowered naturally by a tiny amount and lower eyelids slightly covering the iris edge combined with 7 degrees toward image-left.
- **low-center**: a very gentle 5-degree downward glance, upper eyelids lowered naturally by a tiny amount and lower eyelids slightly covering the iris edge combined with straight ahead horizontally.
- **low-right-soft**: a very gentle 5-degree downward glance, upper eyelids lowered naturally by a tiny amount and lower eyelids slightly covering the iris edge combined with 7 degrees toward image-right.
- **low-right**: a very gentle 5-degree downward glance, upper eyelids lowered naturally by a tiny amount and lower eyelids slightly covering the iris edge combined with 15 degrees toward image-right.

## Dizzy cursor interaction

Rapid, substantial gaze changes near the head within a 2.2-second window trigger a 3.6-second dizzy expression. A 7.2-second cooldown from activation prevents immediate retriggering. Spiral eyes and orbiting stars are drawn as an SVG overlay, preserving the original portrait and its glasses alignment. Normal gaze is suspended during the reaction and restored afterward. Fine-pointer devices only; disabled for reduced motion. Gesture detection lives in src/components/dizzyGesture.js.


The gesture detector now measures signed rotation of the raw cursor vector around the face: about three continuous circles within two seconds. The wider orbit area accepts circles around the whole head. Slow circles, back-and-forth movement and jitter do not trigger it. A generated, softly masked wobbly mouth replaces the smile while dizzy (see dizzy-mouth.md).

