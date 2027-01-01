import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { paginasCategoria, paginasProducto, sitemapXml } from './src/lib/seoCategorias'

/** Inserta título, descripción, etiquetas para redes y contenido visible en la plantilla de index.html. */
function pagina(base: string, o: { title: string; description: string; url: string; image?: string; type: string; html: string }) {
  const a = (t: string) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
  const meta = [
    `<meta name="description" content="${a(o.description)}" />`,
    `<link rel="canonical" href="${a(o.url)}" />`,
    `<meta property="og:title" content="${a(o.title)}" />`,
    `<meta property="og:description" content="${a(o.description)}" />`,
    `<meta property="og:url" content="${a(o.url)}" />`,
    `<meta property="og:type" content="${o.type}" />`,
    '<meta property="og:site_name" content="DRAXEL" />',
    ...(o.image
      ? [`<meta property="og:image" content="${a(o.image)}" />`, '<meta name="twitter:card" content="summary_large_image" />']
      : []),
  ].join('\n    ')
  return base
    .replace(/<title>[^<]*<\/title>/, `<title>${a(o.title)}</title>`)
    .replace(/<meta name="description"[^>]*\/>/, '')
    .replace('</head>', `    ${meta}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${o.html}</div>`)
}

/**
 * Genera HTML estático para categorías y productos, con etiquetas para buscadores y redes,
 * además del sitemap completo.
 */
function paginasEstaticas(): Plugin {
  return {
    name: 'paginas-estaticas',
    apply: 'build',
    closeBundle() {
      const out = path.resolve('dist')
      const base = readFileSync(path.join(out, 'index.html'), 'utf8')
      for (const p of paginasCategoria()) {
        const html = pagina(base, { title: p.title, description: p.description, url: p.url, type: 'website', html: p.html })
        mkdirSync(path.join(out, p.categoria), { recursive: true })
        writeFileSync(path.join(out, p.categoria, 'index.html'), html)
      }
      for (const p of paginasProducto()) {
        const html = pagina(base, { title: p.title, description: p.description, url: p.url, image: p.image, type: 'product', html: p.html })
        mkdirSync(path.join(out, 'producto', p.id), { recursive: true })
        writeFileSync(path.join(out, 'producto', p.id, 'index.html'), html)
      }
      writeFileSync(path.join(out, 'sitemap.xml'), sitemapXml())
    },
  }
}

// Vista previa del sandbox: el host *.e2b.app debe estar permitido.
export default defineConfig({
  plugins: [react(), tailwindcss(), paginasEstaticas()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    port: 5180,
    host: true,
    allowedHosts: ['.e2b.app'],
  },
})
