import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { paginasCategoria } from './src/lib/seoCategorias'

/**
 * Genera dist/<categoria>/index.html con título, descripción, canónica y el listado de productos,
 * para que los buscadores vean cada categoría sin ejecutar JavaScript.
 */
function categoriasEstaticas(): Plugin {
  return {
    name: 'categorias-estaticas',
    apply: 'build',
    closeBundle() {
      const out = path.resolve('dist')
      const base = readFileSync(path.join(out, 'index.html'), 'utf8')
      for (const p of paginasCategoria()) {
        const meta = [
          `<meta name="description" content="${p.description}" />`,
          `<link rel="canonical" href="${p.url}" />`,
          `<meta property="og:title" content="${p.title}" />`,
          `<meta property="og:description" content="${p.description}" />`,
          `<meta property="og:url" content="${p.url}" />`,
          '<meta property="og:type" content="website" />',
        ].join('\n    ')
        const html = base
          .replace(/<title>[^<]*<\/title>/, `<title>${p.title}</title>`)
          .replace(/<meta name="description"[^>]*\/>/, '')
          .replace('</head>', `    ${meta}\n  </head>`)
          .replace('<div id="root"></div>', `<div id="root">${p.html}</div>`)
        mkdirSync(path.join(out, p.categoria), { recursive: true })
        writeFileSync(path.join(out, p.categoria, 'index.html'), html)
      }
    },
  }
}

// Vista previa del sandbox: el host *.e2b.app debe estar permitido.
export default defineConfig({
  plugins: [react(), tailwindcss(), categoriasEstaticas()],
  server: {
    port: 5180,
    host: true,
    allowedHosts: ['.e2b.app'],
  },
})
