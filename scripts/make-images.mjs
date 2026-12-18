// Compose the social card from the existing avatar and native SVG typography.
// Bump the versioned filename in src/seo/meta.js when changing this artwork.
import { readFile, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const host = (process.env.VITE_SITE_URL || 'https://sushant.coneiz.com').replace(/^https?:\/\//, '').replace(/\/+$/, '')
const avatar = (await sharp(await readFile('public/images/sushant-avatar.webp')).png().toBuffer()).toString('base64')
const sans = "'Segoe UI', Arial, sans-serif"
const og = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="#f8f4ee"/>
<text x="48" y="51" font-family="${sans}" font-size="22" font-weight="600" fill="#241910">Sushant Sharma</text>
<text x="48" y="250" font-family="${sans}" font-size="203" font-weight="800" letter-spacing="-14" fill="#ff5b14">SUSHANT</text>
<text x="50" y="365" font-family="${sans}" font-size="45" font-weight="600" letter-spacing="-2" fill="#241910">Frontend developer.</text>
<text x="52" y="407" font-family="${sans}" font-size="23" fill="#786657">Co-founder, CONEIZ Enterprises</text>
<text x="52" y="484" font-family="${sans}" font-size="23" fill="#43291c">React components &amp; UI experiments.</text>
<image x="540" y="65" width="670" height="670" xlink:href="data:image/png;base64,${avatar}"/>
<text x="52" y="585" font-family="${sans}" font-size="20" font-weight="600" fill="#c2410c">${host}</text>
</svg>`
const image = await sharp(Buffer.from(og)).png({compressionLevel:9}).toBuffer()
await writeFile('public/og-sushant-orange-v4.png', image)
await writeFile('public/og-image.png', image)

const favicon = await readFile('public/favicon.svg')
for (const [file, size] of [['public/apple-touch-icon.png',180],['public/icon-192.png',192],['public/icon-512.png',512]]) {
  await writeFile(file, await sharp(favicon, { density:600 }).resize(size,size).png().toBuffer())
}
console.log(`Wrote orange avatar social card (1200×630) and app icons for ${host}`)
