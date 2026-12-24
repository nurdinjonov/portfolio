import { activityPaths } from './src/data/activity.ts'
import { build, defineConfig, type Connect, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { mkdtemp, mkdir, readFile, writeFile, rm } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { author, locales, metadata, routeAt, routes, site, type Route } from './src/seo/site.ts'
import { checkBuildFiles, securityHeaders, verifyInlinePolicy } from './scripts/security.ts'
import { redirects } from './src/data/download.ts'
import { links } from './src/data/profile.ts'
import { planner } from './src/data/projects.ts'
import { languages, translations } from './src/locales/index.ts'

const assetOptions = { assetsInlineLimit: (file: string) => (/\.(?:svg|woff2?)$/i.test(file) ? false : undefined) }
function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}
const devProject = { script: '/src/pages/planner-demo.ts', css: '/src/styles/planner.css' }

function page(template: string, { lang, urls, project }: Route, body = '', assets = devProject) {
  const { title, url, meta, og, data } = metadata(lang, project)
  const head = [
    '<title>' + escapeHtml(title) + '</title>',
    '<link rel="canonical" href="' + url + '">',
    ...locales.map((l) => '<link rel="alternate" hreflang="' + l + '" href="' + site + urls[l] + '">'),
    '<link rel="alternate" hreflang="x-default" href="' + site + urls.uz + '">',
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
  // The case study is static HTML with its own small parser, without the React home bundle.
  if (project) {
    template = template.replace(/<script type="module"[^>]* src="\/(?:assets\/|src\/main\.tsx)[^"]*"><\/script>/, '')
    template = template.replace(/<link rel="modulepreload"[^>]*>/g, '')
    template = template.replace('</head>', '<link rel="stylesheet" href="' + assets.css + '"></head>')
    head.push('<script type="module" src="' + assets.script + '"></script>')
  }
  return template
    .replace('<html lang="uz">', '<html lang="' + lang + '">')
    .replace('<!--portfolio-head-->', () => head.join('\n    '))
    .replace('<div id="root"></div>', () => '<div id="root">' + body + '</div>')
}

// Pre-render every route from the same content as the browser.
async function renderPages(dir: string, assets: typeof devProject, policy: string) {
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
    for (const route of routes) {
      const folder = resolve(dir, route.path.slice(1))
      await mkdir(folder, { recursive: true })
      const html = page(template, route, render(route.lang, route.project), assets)
      verifyInlinePolicy(html, policy, route.path)
      await writeFile(resolve(folder, 'index.html'), html)
    }
  } finally {
    await rm(temp, { recursive: true, force: true })
  }
}

function crawlFiles() {
  return {
    'robots.txt': 'User-agent: *\nAllow: /\n\nSitemap: ' + site + '/sitemap.xml\n',
    'llms.txt': [
      '# ' + author,
      '',
      '> ' + translations.en.story,
      '',
      '## Portfolio',
      ...routes.map(({ lang, path, project }) =>
        '- [' + (project ? planner.name : author) + ' (' + languages[lang] + ')](' + site + path + ')',
      ),
      '',
      '## Code',
      '- [GitHub](' + links.github + ')',
      '- [DailyPlanner](' + planner.repo + ')',
      '',
    ].join('\n'),
    'sitemap.xml': [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...routes.map(({ path }) => '  <url><loc>' + site + path + '</loc></url>'),
      '</urlset>',
      '',
    ].join('\n'),
  }
}

function sendNotFound(res: import('node:http').ServerResponse, html: string) {
  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, follow' })
  res.end(html)
}

// Runs after Vite's static file handling. Unknown routes must never serve the portfolio with 200.
function pageRoutes(notFound: string, dev: boolean): Connect.NextHandleFunction {
  return (req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next()
    const url = req.originalUrl || req.url || '/'
    const [path = '/'] = url.split('?')
    const route = routeAt(path)?.path
    if (route && (path === route || path === route + 'index.html')) {
      if (dev) req.url = '/index.html'
      return next()
    }
    if (route && path === route.slice(0, -1) && route !== '/') {
      res.writeHead(308, { Location: route + url.slice(path.length) })
      return res.end()
    }
    sendNotFound(res, notFound)
  }
}

const downloadRedirects: Connect.NextHandleFunction = (req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next()
  const path = req.url?.split('?')[0]
  const rule = redirects(planner).find(({ source }) => source === path)
  if (!rule) return next()
  res.writeHead(307, { Location: rule.destination, 'Cache-Control': 'no-store' })
  res.end()
}

async function loadConfig() {
  return JSON.parse(await readFile('vercel.json', 'utf8'))
}

function portfolioPages(): Plugin {
  let building = false
  return {
    name: 'portfolio-pages',
    enforce: 'post',
    configResolved(config) {
      building = config.command === 'build'
    },
    async transformIndexHtml(html, ctx) {
      if (building) return
      const route = routeAt(ctx.originalUrl?.split('?')[0] || ctx.path)
      if (!route) return
      if (!route.project || !ctx.server) return page(html, route)
      const { render } = await ctx.server.ssrLoadModule('/src/prerender.tsx')
      const template = html.replace('</head>', '<link rel="stylesheet" href="/src/index.css"></head>')
      return page(template, route, render(route.lang, true))
    },
    async configureServer(server) {
      server.middlewares.use(downloadRedirects)
      const files = crawlFiles()
      server.middlewares.use((req, res, next) => {
        const name = req.url?.split('?')[0]?.slice(1)
        if (name !== 'sitemap.xml' && name !== 'robots.txt' && name !== 'llms.txt') return next()
        res.setHeader('Content-Type', name === 'sitemap.xml' ? 'application/xml' : 'text/plain; charset=utf-8')
        res.end(files[name])
      })
      const errorPage = await readFile(resolve(server.config.publicDir, '404.html'), 'utf8')
      return () => {
        server.middlewares.use(pageRoutes(errorPage, true))
      }
    },
    async configurePreviewServer(server) {
      const { root, build } = server.config
      const errorPage = await readFile(resolve(root, build.outDir, '404.html'), 'utf8')
      const headers = securityHeaders(await loadConfig())
      server.middlewares.use((req, res, next) => {
        for (const [key, value] of Object.entries(headers)) res.setHeader(key, value)
        const path = req.url?.split('?')[0] ?? ''
        try {
          decodeURI(path)
        } catch {
          return sendNotFound(res, errorPage)
        }
        next()
      })
      server.middlewares.use(downloadRedirects)
      return () => {
        server.middlewares.use(pageRoutes(errorPage, false))
      }
    },
    generateBundle() {
      // One static CDN route per action, with no server function or user payload.
      for (const url of Object.values(activityPaths)) {
        this.emitFile({ type: 'asset', fileName: url.slice(1), source: 'ok' })
      }
      for (const [fileName, source] of Object.entries(crawlFiles())) {
        this.emitFile({ type: 'asset', fileName, source })
      }
    },
    async buildStart() {
      if (!building) return
      const config = await loadConfig()
      if (JSON.stringify(config.redirects) !== JSON.stringify(redirects(planner))) {
        throw new Error('Run npm run release:activate with the verified release manifest')
      }
      await checkBuildFiles('public')
    },
    async writeBundle(options, bundle) {
      const files = Object.values(bundle)
      const script = files.find((file) => file.type === 'chunk' && file.isEntry && file.name === 'planner-demo')
      const css = files.find((file) => file.fileName.startsWith('assets/planner-') && file.fileName.endsWith('.css'))
      if (!script || !css) throw new Error('Missing project assets: ' + Object.keys(bundle).join(', '))
      const dir = resolve(options.dir || 'dist')
      const policy = securityHeaders(await loadConfig())['Content-Security-Policy']
      if (!policy) throw new Error('Missing Content-Security-Policy')
      verifyInlinePolicy(await readFile(resolve(dir, '404.html'), 'utf8'), policy, '404.html')
      await renderPages(dir, { script: '/' + script.fileName, css: '/' + css.fileName }, policy)
      await checkBuildFiles(dir)
    },
  }
}
export default defineConfig({
  appType: 'mpa',
  plugins: [react(), portfolioPages()],
  build: {
    ...assetOptions,
    rolldownOptions: {
      input: {
        index: resolve('index.html'),
        'planner-demo': resolve('src/pages/planner-demo.ts'),
        planner: resolve('src/styles/planner.css'),
      },
    },
  },
})
