import sharp from 'sharp'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { downloadTarget, redirects, releaseUrl } from '../src/data/download.ts'
import { preview, createServer } from 'vite'
import { translations } from '../src/locales/index.ts'
import { links, portfolioRepo } from '../src/data/profile.ts'
import { planner, screens, projects } from '../src/data/projects.ts'
import { resolve } from 'node:path'
import { site, paths, locales, metadata, cover, projectCover, languageAt, apkUrl, projectPaths, routes, routeAt, author, russianName } from '../src/seo/site.ts'

const canonicalHost = 'https://www.nurdinjonov.uz'
test('SEO URLs match the Vercel production domain and language routes', () => {
  assert.equal(site, canonicalHost)
  assert.equal(apkUrl, canonicalHost + '/download/dailyplanner/')
  assert.deepEqual(paths, { uz: '/', en: '/en/', ru: '/ru/' })
  assert.equal(new Set(locales.map((l) => metadata(l).title)).size, 3)
  assert.equal(new Set(locales.map((l) => metadata(l).meta.description)).size, 3)
  const vercel = JSON.parse(readFileSync(resolve(import.meta.dirname, '../vercel.json'), 'utf8'))
  assert.equal(vercel.trailingSlash, true)
})

const dist = resolve(import.meta.dirname, '../dist')
const read = (path) => readFileSync(resolve(dist, path), 'utf8')
test('APK delivery is outside the static site and matches Vercel routing', () => {
  const config = JSON.parse(readFileSync(resolve(import.meta.dirname, '../vercel.json'), 'utf8'))
  assert.deepEqual(config.redirects, redirects(planner))
  assert.equal(new Set(config.redirects.map((rule) => rule.source)).size, config.redirects.length)
  assert.equal(readdirSync(dist, { recursive: true }).filter((f) => /\.(apk|aab|apks)$/i.test(f)).length, 0)
  assert.match(planner.sha256, /^[a-f0-9]{64}$/)
  assert.ok(Number.isSafeInteger(planner.bytes) && planner.bytes > 0)
  assert.ok(Number.isSafeInteger(planner.code) && planner.code > 0)
  assert.equal(releaseUrl('3.0.3'), 'https://github.com/nurdinjonov/dailyPlanner/releases/download/v3.0.3/DailyPlanner-v3.0.3.apk')
})

test('a new release keeps old version links and rejects invalid records', () => {
  const next = { version: '10.1.1', code: 901, bytes: 42, sha256: 'b'.repeat(64), previous: [planner] }
  const rules = redirects(next)
  for (const source of ['/DailyPlanner.apk', '/download/dailyplanner/', '/download/dailyplanner', '/download/dailyplanner/v10.1.1/']) {
    assert.equal(rules.find(r => r.source === source).destination, releaseUrl(next.version))
  }
  assert.equal(rules.find(r => r.source === planner.apk + 'v' + planner.version + '/').destination, downloadTarget(planner))
  for (const bad of [{bytes: 0}, {code: 1.5}, {sha256: 'bad'}, {version: '../'}, {archiveCommit: 'main'}]) {
    assert.throws(() => downloadTarget({ ...next, ...bad }))
  }
})

async function checkDownloads(base) {
  for (const { source, destination } of redirects(planner)) {
    for (const method of ['GET', 'HEAD']) {
      const res = await fetch(base + source + '?ref=qr', { method, redirect: 'manual' })
      assert.equal(res.status, 307)
      assert.equal(res.headers.get('location'), destination)
      assert.equal(res.headers.get('cache-control'), 'no-store')
    }
  }
}
for (const lang of locales) {
  test(lang + ' HTML is readable before JS and has matching search and sharing metadata', () => {
    const html = read(paths[lang].slice(1) + 'index.html')
    const { url, meta, title } = metadata(lang)
    assert.equal(languageAt(paths[lang]), lang)
    assert.equal(languageAt(paths[lang] + 'index.html'), lang)
    assert.ok(html.includes('<title>' + title + '</title>'))
    assert.ok(html.includes('property="og:title" content="' + title + '"'))
    assert.ok(html.includes('<html lang="' + lang + '">'))
    assert.equal(html.match(/<h1[ >]/g)?.length, 1)
    assert.match(html, /<h1>.*Xojiakbar.*Nurdinjonov.*<\/h1>/)
    for (const section of ['home', 'projects', 'skills', 'about', 'contact'])
      assert.ok(html.includes('id="' + section + '"'))
    assert.ok(html.includes('DailyPlanner &amp; Focus'))
    assert.equal(html.match(/rel="canonical"/g)?.length, 1)
    assert.ok(html.includes('rel="canonical" href="' + url + '"'))
    assert.ok(html.includes('name="description" content="' + meta.description + '"'))
    assert.ok(html.includes('property="og:url" content="' + url + '"'))
    assert.ok(html.includes('property="og:image" content="' + cover + '"'))
    assert.ok(html.includes('name="twitter:image" content="' + cover + '"'))
    assert.ok(html.includes('name="twitter:card" content="summary_large_image"'))
    for (const l of locales) assert.ok(html.includes('hreflang="' + l + '" href="' + site + paths[l] + '"'))
    const graph = JSON.parse(
      html.match(/<script id="profile-schema" type="application\/ld\+json">(.+?)<\/script>/)[1],
    )['@graph']
    const profile = graph.find((item) => item['@type'] === 'ProfilePage')
    const app = graph.find((item) => item['@type'] === 'SoftwareApplication')
    assert.equal(app.softwareVersion, planner.version)
    assert.equal(app.downloadUrl, site + planner.apk)
    assert.ok(html.includes('download="DailyPlanner-v' + planner.version + '.apk"'))
    assert.ok(html.includes((planner.bytes / 1048576).toFixed(2)))
    assert.equal(profile.url, url)
    assert.equal(url, canonicalHost + paths[lang])
    assert.equal(profile.inLanguage, lang)
    assert.ok(!html.includes('https://nurdinjonov.uz'))
    assert.ok(html.includes('name="robots" content="index, follow, max-image-preview:large"'))
    assert.ok(html.includes('name="twitter:title" content="' + title + '"'))
    assert.ok(html.includes('name="twitter:description" content="' + meta.description + '"'))
    assert.ok(html.includes('property="og:description" content="' + meta.description + '"'))
    assert.ok(html.includes('hreflang="x-default" href="' + canonicalHost + '/"'))
    assert.equal(html.match(/rel="alternate"/g)?.length, 4)
    for (const locale of locales)
      assert.ok(html.includes('href="' + paths[locale] + '" lang="' + locale + '" hrefLang="' + locale + '"'))
    const ids = new Set([...html.matchAll(/ id="([^"]+)"/g)].map(m => m[1]))
    for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(id), id)
    const external = [links.linkedin, links.github, links.telegram, links.instagram, planner.repo, portfolioRepo]
    for (const href of [...external, 'mailto:' + links.email]) {
      assert.ok(html.includes('href="' + href + '"'), href)
    }
    assert.match(html, /<details class="fallback-menu"><summary/)
    assert.match(html, /<details class="architecture">/)
    assert.match(html, /<footer class="wrap" data-year="\d{4}">/)
    assert.match(html, /<main id="main" tabindex="-1">/i)
    for (const id of ['projects', 'skills', 'about', 'contact']) {
      const section = html.match(new RegExp('<section [^>]*id="' + id + '"[^>]*>([\\s\\S]*?)</section>'))
      assert.match(section[1], /<h2[ >]/)
    }
    assert.match(html, /<article class="showpiece">/)
    for (const image of html.matchAll(/<img [^>]*>/g)) assert.match(image[0], / alt="/)
    for (const alt of translations[lang].imageAlt) assert.ok(html.includes('alt="' + alt + '"'))
    for (const layer of translations[lang].layers) assert.ok(html.includes(layer))
    assert.equal(graph.find((item) => item['@id'] === profile.mainEntity['@id'])['@type'], 'Person')
    for (const [, path] of html.matchAll(/(?:src|href)="\/(?!\/)([^"#?]+)/g)) {
      if ('/' + path !== planner.apk) assert.ok(existsSync(resolve(dist, path)), path + ' missing from dist')
    }
    assert.ok(!html.includes('localhost') && !html.includes('127.0.0.1'))
  })
}
for (const lang of locales) {
  const profilePage = () => read(paths[lang].slice(1) + 'index.html').split('<body>')[1]
  const t = translations[lang]
  test(lang + ' hiring status, project evidence and education are visible in the initial HTML', () => {
    const body = profilePage()
    const intro = body.split('<div class="intro">')[1].split('<div class="socials">')[0]
    assert.ok(intro.includes('href="#contact" class="availability"'))
    for (const text of [t.availability, t.intro, t.role, t.seeWork, 'DailyPlanner', 'ASP.NET Core'])
      assert.ok(intro.includes(text), text)
    assert.ok(intro.includes('href="#projects"'))
    const about = body.split('id="about">')[1].split('</section>')[0]
    for (const text of [t.story, t.focus, ...t.timeline, 'SQLite', 'C#']) assert.ok(about.includes(text), text)
    assert.ok(body.includes(t.note))
    const groups = body.split('class="tech-list">')[1].split('</section>')[0].split('<h3>').slice(1)
    assert.equal(groups.length, t.groups.length)
    const expected = [
      ['C#', '.NET MAUI', 'Android', 'SQLite'],
      ['React', 'TypeScript', 'Vite', 'Git'],
      ['Node.js', 'PostgreSQL', 'Postman'],
      ['Docker', 'Linux'],
      ['ASP.NET Core'],
    ]
    groups.forEach((group, i) => {
      assert.ok(group.startsWith(t.groups[i] + '</h3>'))
      const names = [...group.matchAll(/<\/span>([^<]+)<\/button>/g)].map(m => m[1])
      assert.deepEqual(names, expected[i])
      const refs = [...group.matchAll(/<a href="([^"]+)"/g)].map(m => m[1])
      assert.deepEqual(refs, i < 2 ? names.map(() => i === 0 ? projectPaths[lang] : portfolioRepo) : [])
    })
  })
  test(lang + ' offers the CV only when the approved asset exists, otherwise keeps contact', () => {
    const intro = profilePage().split('<div class="actions">')[1].split('</div>')[0]
    const name = 'Xojiakbar-Nurdinjonov-CV.pdf'
    const source = resolve(import.meta.dirname, '../src/assets/cv', name)
    if (existsSync(source)) {
      const href = intro.match(/href="\/([^"]+\.pdf)"/)?.[1]
      assert.ok(href && intro.includes('download="' + name + '"') && intro.includes(t.cv))
      assert.deepEqual(readFileSync(resolve(dist, href)), readFileSync(source))
    } else {
      assert.doesNotMatch(intro, /download=|\.pdf/i)
      assert.ok(intro.includes('href="#contact"') && intro.includes(t.contact))
    }
  })
}

test('robots and sitemap point to all localized entry points', () => {
  assert.equal(read('robots.txt').trim(), 'User-agent: *\nAllow: /\n\nSitemap: ' + canonicalHost + '/sitemap.xml')
  assert.equal(routes.length, 6)
  const pages = Array.from(read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g), (m) => m[1])
  assert.deepEqual(
    pages,
    [...locales.map((l) => site + paths[l]), ...locales.map((l) => site + paths[l] + 'projects/dailyplanner/')],
  )
})
test('social preview and icons have the specified PNG dimensions', () => {
  for (const [name, w, h] of [
    [new URL(cover).pathname.slice(1), 1200, 630],
    [new URL(projectCover).pathname.slice(1), 1200, 630],
    ['favicon-96.png', 96, 96],
    ['apple-touch-icon.png', 180, 180],
  ]) {
    const bytes = readFileSync(resolve(dist, name))
    assert.equal(bytes.toString('ascii', 1, 4), 'PNG')
    assert.equal(bytes.readUInt32BE(16), w)
    assert.equal(bytes.readUInt32BE(20), h)
  }
})

test('preview serves real language pages, crawler files, redirects and a non-indexable 404', async (t) => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
  t.after(() => server.close())
  const base = 'http://127.0.0.1:' + server.httpServer.address().port
  const get = (path) => fetch(base + path, { redirect: 'manual' })
  for (const { path } of routes) {
    const response = await get(path)
    assert.equal(response.status, 200)
    assert.equal(await response.text(), read(path.slice(1) + 'index.html'))
    if (path === '/') continue
    const redirect = await get(path.slice(0, -1) + '?ref=test')
    assert.equal(redirect.status, 308)
    assert.equal(redirect.headers.get('location'), path + '?ref=test')
  }
  for (const name of ['robots.txt', 'sitemap.xml', 'llms.txt']) {
    const response = await get('/' + name)
    assert.equal(response.status, 200)
    assert.equal(await response.text(), read(name))
  }
  await checkDownloads(base)
  for (const path of ['/missing', '/en/missing/', '/ru/missing.html', '/projects/missing/', '/en/projects/dailyplanner/bad/']) {
    const response = await get(path)
    assert.equal(response.status, 404)
    const html = await response.text()
    assert.match(html, /name="robots" content="noindex, follow"/)
    assert.doesNotMatch(html, /rel="canonical"/)
    for (const lang of locales) assert.ok(html.includes('href="' + paths[lang] + '"'))
  }
})

function entities(html) {
  const scripts = [...html.matchAll(/<script [^>]*type="application\/ld\+json">(.+?)<\/script>/g)]
  assert.equal(scripts.length, 1)
  const data = JSON.parse(scripts[0][1])
  assert.equal(data['@context'], 'https://schema.org')
  const graph = data['@graph']
  assert.equal(new Set(graph.map((node) => node['@id'])).size, graph.length)
  return Object.fromEntries(graph.map((node) => [node['@type'], node]))
}

for (const lang of locales) {
  test(lang + ' profile, project and breadcrumbs describe one author and one Android app', () => {
    const path = projectPaths[lang]
    const url = canonicalHost + path
    const home = read(paths[lang].slice(1) + 'index.html')
    const html = read(path.slice(1) + 'index.html')
    const profile = entities(home)
    const { WebSite, WebPage, Person, SoftwareApplication: app, BreadcrumbList: crumbs } = entities(html)
    assert.equal(WebPage.mainEntity['@id'], app['@id'])
    assert.equal(WebPage.isPartOf['@id'], WebSite['@id'])
    assert.equal(WebPage.breadcrumb['@id'], crumbs['@id'])
    assert.equal(WebPage.url, url)
    assert.equal(WebPage.inLanguage, lang)
    assert.equal(profile.ProfilePage.mainEntity['@id'], Person['@id'])
    assert.equal(profile.ProfilePage.mentions['@id'], app['@id'])
    assert.deepEqual(profile.Person, Person)
    assert.deepEqual(profile.SoftwareApplication, app)
    assert.equal(Person['@id'], canonicalHost + '/#person')
    assert.equal(Person.name, author)
    assert.ok(Person.alternateName.includes('Хожиакбар Нурдинжонов'))
    assert.deepEqual(Person.sameAs, [links.github, links.linkedin, links.telegram])
    assert.equal(Person.affiliation.name, 'PDP University')
    assert.equal(Person.description, translations[lang].story)
    assert.ok(home.split('<body>')[1].includes(Person.description))
    assert.ok(home.includes('href="' + path + '"'))
    assert.equal(app.author['@id'], Person['@id'])
    assert.equal(app.url, url)
    assert.equal(app.operatingSystem, 'Android')
    assert.equal(app.downloadUrl, apkUrl)
    assert.equal(app.offers.price, 0)
    assert.equal(app.offers.priceCurrency, 'UZS')
    assert.equal(app.isAccessibleForFree, true)
    assert.deepEqual(crumbs.itemListElement.map((item) => [item.position, item.item, item.name]), [
      [1, site + paths[lang], translations[lang].home],
      [2, url, planner.name],
    ])
    for (const form of [path, path.slice(0, -1), path + 'index.html']) {
      assert.equal(routeAt(form).path, path)
      assert.equal(languageAt(form), lang)
    }
    assert.equal(html.match(/rel="canonical"/g)?.length, 1)
    assert.ok(html.includes('rel="canonical" href="' + url + '"'))
    assert.ok(html.includes('property="og:url" content="' + url + '"'))
    assert.ok(html.includes('<html lang="' + lang + '">'))
    assert.ok(html.includes('<title>' + WebPage.name.replaceAll('&', '&amp;') + '</title>'))
    assert.ok(html.includes('name="description" content="' + WebPage.description + '"'))
    assert.equal(html.match(/rel="alternate"/g)?.length, 4)
    for (const [l, dest] of Object.entries({ ...projectPaths, 'x-default': projectPaths.uz })) {
      assert.ok(html.includes('hreflang="' + l + '" href="' + site + dest + '"'))
    }
    assert.doesNotMatch(html, /noindex|nosnippet|localhost/)
    const scripts = [...html.matchAll(/<script[^>]*\bsrc="([^"]+)"/g)]
    assert.equal(scripts.length, 1)
    assert.match(scripts[0][1], /^\/assets\/planner-demo-[\w-]+\.js$/)
    assert.equal(WebPage.primaryImageOfPage.url, projectCover)
    assert.ok(html.includes('property="og:image" content="' + projectCover + '"'))
    assert.ok(html.includes('name="twitter:image" content="' + projectCover + '"'))
    assert.equal(app.installUrl, apkUrl)
    assert.equal(app.fileSize, planner.fileSizeMiB + ' MiB')
    assert.match(html, /<link rel="stylesheet"/)
    const body = html.split('<body>')[1]
    assert.ok(body.includes(planner.sha256))
    assert.equal(body.match(/<h1[ >]/g)?.length, 1)
    assert.ok(body.replace(/<[^>]+>/g, '').includes((lang === 'ru' ? russianName : author) + ' ' + translations[lang].seo.projectText))
    for (const dest of [planner.repo, planner.apk, paths[lang], paths[lang] + '#demo', paths[lang] + '#about', ...Object.values(projectPaths)]) {
      assert.ok(body.includes('href="' + dest + '"'), dest)
    }
    for (const [, file] of html.matchAll(/(?:src|href)="\/(?!\/)([^"#?]+)/g)) {
      if ('/' + file !== planner.apk) assert.ok(existsSync(resolve(dist, file)), file)
    }
    for (const alt of translations[lang].imageAlt) assert.ok(body.includes('alt="' + alt + '"'))
  })
}

for (const lang of locales) {
  test(lang + ' DailyPlanner case study includes the example, evidence, history and QR before JS', () => {
    const html = read(projectPaths[lang].slice(1) + 'index.html')
    const home = read(paths[lang].slice(1) + 'index.html')
    const body = html.split('<body>')[1]
    const t = translations[lang]
    for (const id of ['try', 'screens', 'architecture', 'install']) assert.ok(body.includes('id="' + id + '"'))
    for (const text of [t.example, t.tomorrow, t.priority[2], '16:30', 'NaturalInputParser', 'AlarmManager',
      'SQLite', 'WAL', 'MVVM', 'Xiaomi 14 Ultra', '549/549', '932', 'v3.0.3', 'v3.0.2', 'v3.0.1']) {
      assert.ok(body.includes(text), text)
    }
    assert.ok(body.includes('href="#try"') && body.includes('href="#install"'))
    assert.ok(body.includes('class="install-qr"') && body.includes('<svg'))
    assert.equal(body.split('download="DailyPlanner-v' + planner.version + '.apk"').length - 1, 2)
    assert.match(html, /href="\/assets\/planner-[\w-]+\.css"/)
    assert.doesNotMatch(home, /planner-demo-|href="\/assets\/planner-[\w-]+\.css"|class="parser-panel"/)
    assert.doesNotMatch(body, /<form|contenteditable/)
  })
}

test('the optional plain text index lists only published canonical pages and source links', () => {
  const index = read('llms.txt')
  assert.ok(index.includes(translations.en.story))
  const urls = [...index.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map((m) => m[1])
  assert.deepEqual(urls, [...routes.map(({ path }) => site + path), links.github, planner.repo])
})

test('Vite dev keeps the static project page separate from the interactive home entry', async (t) => {
  const server = await createServer({ server: { host: '127.0.0.1', port: 0 } })
  t.after(() => server.close())
  await server.listen()
  const base = 'http://127.0.0.1:' + server.httpServer.address().port
  await checkDownloads(base)
  for (const lang of locales) {
    const res = await fetch(base + projectPaths[lang] + '?ref=test')
    assert.equal(res.status, 200)
    const html = await res.text()
    assert.equal(entities(html).WebPage.url, site + projectPaths[lang])
    assert.match(html, /<h1>DailyPlanner/)
    assert.doesNotMatch(html, /src="\/src\/main\.tsx/)
    assert.match(html, /href="\/src\/index.css"/)
    assert.ok(html.includes('href="/src/styles/planner.css"'))
    assert.ok(html.includes('src="/src/pages/planner-demo.ts"'))
  }
})

test('five search crawler tokens receive readable and indexable HTML at all six local URLs', async (t) => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
  t.after(() => server.close())
  const base = 'http://127.0.0.1:' + server.httpServer.address().port
  const agents = ['Googlebot', 'OAI-SearchBot', 'bingbot', 'Claude-SearchBot', 'PerplexityBot']
  for (const agent of agents) {
    for (const { path, lang, project } of routes) {
      const res = await fetch(base + path, { headers: { 'user-agent': agent }, redirect: 'manual' })
      assert.equal(res.status, 200, agent + ' ' + path)
      assert.match(res.headers.get('content-type'), /text\/html/i)
      assert.doesNotMatch(res.headers.get('x-robots-tag') || '', /noindex|none|nosnippet/i)
      const html = await res.text()
      assert.match(html, /name="robots" content="index, follow, max-image-preview:large"/)
      const visible = html.split('<body>')[1].replace(/<[^>]*>/g, '')
      assert.ok(visible.includes(project ? translations[lang].seo.projectText : translations[lang].story))
    }
  }
})

test('all screenshots have sharp responsive variants and full-resolution zoom targets', async () => {
  for (const key of planner.images) {
    const base = resolve(dist, 'dailyplanner', key)
    const original = await sharp(base + '.jpg').metadata()
    assert.equal(original.width, 1152)
    assert.equal(original.height, 2560)
    const webp = await sharp(base + '-480.webp').metadata()
    assert.equal(webp.width, 480)
    for (const width of [320, 480, 640, 960]) {
      const file = base + '-' + width + '.avif'
      const { data, info } = await sharp(file).raw().toBuffer({ resolveWithObject: true })
      const expected = await sharp(base + '.jpg').resize(width).raw().toBuffer()
      assert.equal(info.width, width)
      assert.equal(info.height, Math.round(original.height * width / original.width))
      assert.equal(data.length, expected.length)
      // Compare against the same Lanczos resize, not the differently sized original.
      let error = 0
      for (let i = 0; i < data.length; i++) error += (data[i] - expected[i]) ** 2
      assert.ok(10 * Math.log10((255 ** 2 * data.length) / error) > 42, file + ' PSNR below 42 dB')
      assert.ok(readFileSync(file).length < readFileSync(base + '.jpg').length)
    }
  }
  for (const { path } of routes) {
    const html = read(path.slice(1) + 'index.html')
    assert.doesNotMatch(html, /<img[^>]*src="[^"]+\.jpg"/)
    for (const key of planner.images) {
      assert.ok(html.includes('href="/dailyplanner/' + key + '.jpg"'))
      const candidates = planner.widths.map((w) => '/dailyplanner/' + key + '-' + w + '.avif ' + w + 'w')
      assert.ok(html.includes('srcSet="' + candidates.join(', ') + '" sizes="'))
    }
  }
})

test('entry points preload used fonts and keep optional scripts out of initial requests', () => {
  const assets = readdirSync(resolve(dist, 'assets'))
  assert.ok(assets.some((f) => /^Terminal-.+\.js$/.test(f)))
  assert.ok(assets.some((f) => /^LiveDemo-.+\.js$/.test(f)))
  for (const { project, path } of routes) {
    const html = read(path.slice(1) + 'index.html')
    assert.doesNotMatch(html, /<(?:link|script) [^>]*(?:Terminal|LiveDemo)-[^"]+\.js/)
    if (project) assert.doesNotMatch(html, /rel="modulepreload"/)
    const fonts = [...html.matchAll(/rel="preload" as="font"[^>]+href="([^"]+)"/g)]
    assert.equal(fonts.length, 2)
    for (const [, font] of fonts) assert.ok(assets.includes(font.split('/').pop()))
  }
})

test('immutable assets use hashed names and mutable downloads stay outside that cache', () => {
  const config = JSON.parse(readFileSync(resolve(import.meta.dirname, '../vercel.json'), 'utf8'))
  const immutable = config.headers.filter((rule) => rule.headers.some((h) => h.value.includes('immutable')))
  assert.deepEqual(immutable.map((rule) => rule.source), ['/assets/(.*)'])
  assert.match(immutable[0].headers[0].value, /max-age=31536000/)
  for (const name of readdirSync(resolve(dist, 'assets'))) assert.match(name, /-[\w-]{8}\.\w+$/)
})

test('Project IDs, screenshots, captions and translations stay aligned', () => {
  assert.equal(new Set(projects.map(({ id }) => id)).size, projects.length)
  assert.deepEqual(screens.map(({ index }) => index), screens.map((_, i) => i))
  assert.equal(new Set(planner.images).size, screens.length)
  function check(value, expected) {
    if (typeof expected === 'string') return assert.ok(value.trim())
    assert.deepEqual(Object.keys(value).sort(), Object.keys(expected).sort())
    for (const key of Object.keys(expected)) check(value[key], expected[key])
  }
  for (const lang of locales) {
    const t = translations[lang]
    check(t, translations.uz)
    assert.equal(t.imageAlt.length, screens.length)
    assert.equal(t.screenshots.length, screens.length)
    assert.equal(t.layers.length, planner.layers.length)
  }
})

test('A linked project renders in each language alongside the interactive card', async (t) => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false } })
  t.after(() => server.close())
  const { createElement } = await import('react')
  const { renderToStaticMarkup } = await import('react-dom/server')
  const { Projects } = await server.ssrLoadModule('/src/sections/Projects.tsx')
  const { AppProvider } = await server.ssrLoadModule('/src/context/AppContext.tsx')
  const extra = {
    kind: 'link', id: 'test', name: 'Fixture', tech: ['TestTech'], url: 'https://example.org/demo',
    description: { uz: 'Sinov', en: 'Sample', ru: 'Пример' },
  }
  for (const url of ['http://example.org', 'https://user@example.org/', 'mailto:demo@example.org']) {
    const section = createElement(Projects, { projects: [{ ...extra, url }] })
    assert.throws(() => renderToStaticMarkup(section), /Project links must use HTTPS/)
  }
  for (const lang of locales) {
    const section = createElement(Projects, { projects: [planner, extra] })
    const html = renderToStaticMarkup(createElement(AppProvider, { initialLanguage: lang }, section))
    assert.equal(html.match(/<article/g)?.length, 2)
    assert.equal(html.match(/download="/g)?.length, 1)
    assert.ok(html.includes(extra.description[lang]))
    assert.ok(html.includes('href="' + extra.url + '"'))
    assert.ok(html.includes('TestTech'))
  }
})
