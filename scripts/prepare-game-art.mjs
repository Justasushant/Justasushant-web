import { mkdir, writeFile, access } from 'node:fs/promises'
import sharp from 'sharp'
import { games } from '../src/data/games.js'

await mkdir('public/images/games', { recursive:true })
const queue = games.filter(game => game.id)
const failures = []
await Promise.all(Array.from({ length:4 }, async () => {
  while (queue.length) {
    const game = queue.shift()
    const path = `public/images/games/${game.id}.webp`
    try { await access(path); continue } catch {}
    try {
      const url = `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${game.id}/header.jpg`
      const response = await fetch(url)
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      await sharp(Buffer.from(await response.arrayBuffer())).resize(460,215).webp({quality:83}).toFile(path)
      console.log(`${game.name}: saved`)
    } catch (error) { failures.push({name:game.name, id:game.id, error:error.message}) }
  }
}))
console.log('Missing artwork:',JSON.stringify(failures))
