// Exporta los videos verticales (1080×1920) desde src/remotion.
// Uso: npm run promos -- [id ...]   (sin ids: todas las composiciones)
// Variable opcional REMOTION_BROWSER: ruta a un Chrome/Chromium ya instalado.
import { bundle } from '@remotion/bundler'
import { getCompositions, renderMedia } from '@remotion/renderer'
import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const entry = path.join(root, 'src/remotion/index.ts')
const outDir = path.join(root, 'promos')
const browserExecutable = process.env.REMOTION_BROWSER || null
const filtro = process.argv.slice(2)

mkdirSync(outDir, { recursive: true })
console.log('Empaquetando composiciones…')
const serveUrl = await bundle({ entryPoint: entry, publicDir: path.join(root, 'public') })
const comps = await getCompositions(serveUrl, { browserExecutable })
const elegidas = comps.filter((c) => filtro.length === 0 || filtro.includes(c.id))
if (elegidas.length === 0) {
  console.error('No hay composiciones que coincidan. Disponibles:', comps.map((c) => c.id).join(', '))
  process.exit(1)
}

for (const c of elegidas) {
  const salida = path.join(outDir, `${c.id}.mp4`)
  const t0 = Date.now()
  await renderMedia({
    composition: c,
    serveUrl,
    codec: 'h264',
    outputLocation: salida,
    browserExecutable,
    crf: 22,
    onProgress: ({ renderedFrames }) => {
      if (renderedFrames % 60 === 0) process.stdout.write(`\r${c.id}: ${renderedFrames}/${c.durationInFrames}`)
    },
  })
  console.log(`\n${c.id} → promos/${c.id}.mp4 (${((Date.now() - t0) / 1000).toFixed(0)} s)`)
}
