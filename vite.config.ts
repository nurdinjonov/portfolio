import { build, defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { mkdtemp, mkdir, readFile, writeFile, rm } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { languageAt, locales, metadata, paths, site } from './src/data/site.ts'
import type { Language } from './src/data/translations.ts'

const assetOptions = { assetsInlineLimit: (file: string) => (file.endsWith('.svg') ? false : undefined) }
function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}
function page(template: string, lang: Language, body = '') {
  const { title, url, meta, og, data } = metadata(lang)
  const head = [
    '<title>' + escapeHtml(title) + '</title>',
    '<link rel="canonical" href="' + url + '">',
    ...locales.map((l) => '<link rel="alternate" hreflang="' + l + '" href="' + site + paths[l] + '">'),
    '<link rel="alternate" hreflang="x-default" href="' + site + '/">',
    ...Object.entries(meta).map(
      ([name, content]) => '<meta name="' + name + '" content="' + escapeHtml(content) + '">',
    ),
    ...Object.entries(og).map(
      ([name, content]) => '<meta property="' + name + '" content="' + escapeHtml(content) + '">',
    ),
    '<script id="profile-schema" type="application/ld+json">' +
      JSON.stringify(data).replaceAll('<', '\\u003c') +
      '</script>',
  ]
  return template
    .replace('<html lang="uz">', '<html lang="' + lang + '">')
    .replace('<!--portfolio-head-->', () => head.join('\n    '))
    .replace('<div id="root"></div>', () => '<div id="root">' + body + '</div>')
}

// Use the same React components and the same hashed assets for all three static entry points.
async function renderPages(dir: string) {
  const template = await readFile(resolve(dir, 'index.html'), 'utf8')
  if (!template.includes('<!--portfolio-head-->')) throw new Error('Missing portfolio metadata slot')
  const temp = await mkdtemp(resolve('node_modules', '.portfolio-render-'))
  try {
    await build({
      configFile: false,
      plugins: [react()],
      publicDir: false,
      logLevel: 'error',
      build: {
        ...assetOptions,
        ssr: 'src/prerender.tsx',
        outDir: temp,
        emptyOutDir: false,
        rolldownOptions: { output: { entryFileNames: 'render.mjs' } },
      },
    })
    const { render } = await import(pathToFileURL(resolve(temp, 'render.mjs')).href)
    for (const lang of locales) {
      const folder = resolve(dir, paths[lang].slice(1))
      await mkdir(folder, { recursive: true })
      await writeFile(resolve(folder, 'index.html'), page(template, lang, render(lang)))
    }
  } finally {
    await rm(temp, { recursive: true, force: true })
  }
}

function portfolioPages(): Plugin {
  let building = false
  return {
    name: 'portfolio-pages',
    enforce: 'post',
    configResolved(config) {
      building = config.command === 'build'
    },
    transformIndexHtml(html, ctx) {
      if (!building) return page(html, languageAt(ctx.originalUrl?.split('?')[0] || ctx.path))
    },
    generateBundle() {
      const entries = locales.map((l) => '  <url><loc>' + site + paths[l] + '</loc></url>')
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          ...entries,
          '</urlset>',
          '',
        ].join('\n'),
      })
    },
    async writeBundle(options) {
      await renderPages(resolve(options.dir || 'dist'))
    },
  }
}
export default defineConfig({
  plugins: [react(), portfolioPages()],
  build: assetOptions,
})
