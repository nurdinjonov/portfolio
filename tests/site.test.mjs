import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { site, paths, locales, metadata, cover, languageAt } from '../src/data/site.ts'

const dist = resolve(import.meta.dirname, '../dist')
const read = (path) => readFileSync(resolve(dist, path), 'utf8')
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
