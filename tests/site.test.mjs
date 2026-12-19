import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync, statSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { planner } from '../src/data/projects.ts'
import { resolve } from 'node:path'
import { site, paths, locales, metadata, cover, languageAt } from '../src/data/site.ts'

const dist = resolve(import.meta.dirname, '../dist')
const read = (path) => readFileSync(resolve(dist, path), 'utf8')
test('the published APK matches the signed download and advertised size', () => {
  const path = resolve(dist, planner.apk.slice(1))
  assert.equal(statSync(path).size, planner.bytes)
  const digest = createHash('sha256').update(readFileSync(path)).digest('hex')
  assert.equal(digest, planner.sha256)
})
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
    assert.equal(graph.find((item) => item['@id'] === profile.mainEntity['@id'])['@type'], 'Person')
    for (const [, path] of html.matchAll(/(?:src|href)="\/(?!\/)([^"#?]+)/g)) {
      assert.ok(existsSync(resolve(dist, path)), path + ' missing from dist')
    }
    assert.ok(!html.includes('localhost') && !html.includes('127.0.0.1'))
  })
}
test('robots and sitemap point to all localized entry points', () => {
  assert.ok(read('robots.txt').includes('Sitemap: ' + site + '/sitemap.xml'))
  const pages = Array.from(read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g), (m) => m[1])
  assert.deepEqual(
    pages,
    locales.map((lang) => site + paths[lang]),
  )
})
test('social preview and icons have the specified PNG dimensions', () => {
  for (const [name, w, h] of [
    [new URL(cover).pathname.slice(1), 1200, 630],
    ['favicon-96.png', 96, 96],
    ['apple-touch-icon.png', 180, 180],
  ]) {
    const bytes = readFileSync(resolve(dist, name))
    assert.equal(bytes.toString('ascii', 1, 4), 'PNG')
    assert.equal(bytes.readUInt32BE(16), w)
    assert.equal(bytes.readUInt32BE(20), h)
  }
})
