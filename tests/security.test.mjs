import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { preview } from 'vite'
import {
  securityHeaders,
  privateContent,
  privatePath,
  verifyInlinePolicy,
  checkBuildFiles,
} from '../scripts/security.ts'
import { routes } from '../src/seo/site.ts'
import { planner } from '../src/data/projects.ts'
import { downloadTarget } from '../src/data/download.ts'

const root = resolve(import.meta.dirname, '..')
const config = JSON.parse(readFileSync(resolve(root, 'vercel.json'), 'utf8'))
const headers = securityHeaders(config)
const policy = headers['Content-Security-Policy']
const html = (path) => readFileSync(resolve(root, 'dist', path), 'utf8')
const pages = routes.map((route) => route.path.slice(1) + 'index.html').concat('404.html')

test('site policy limits document sources, framing, capabilities and cross-origin metadata', () => {
  assert.equal(headers['X-Frame-Options'], 'DENY')
  assert.equal(headers['X-Content-Type-Options'], 'nosniff')
  assert.equal(headers['Referrer-Policy'], 'strict-origin-when-cross-origin')
  assert.equal(headers['Cross-Origin-Opener-Policy'], 'same-origin')
  assert.match(headers['Strict-Transport-Security'], /^max-age=31536000$/)
  for (const name of ['camera', 'microphone', 'geolocation', 'payment', 'usb', 'display-capture'])
    assert.ok(headers['Permissions-Policy'].split(', ').includes(name + '=()'))
  assert.doesNotMatch(policy, /unsafe-|https?:|data:|\*/)
  const rules = policy.split('; ')
  for (const name of [
    'default-src',
    'script-src-attr',
    'style-src-attr',
    'frame-ancestors',
    'base-uri',
    'object-src',
    'form-action',
  ])
    assert.ok(rules.includes(name + " 'none'"))
  for (const name of ['script-src', 'style-src', 'font-src', 'img-src', 'connect-src'])
    assert.ok(rules.some((line) => line.startsWith(name + " 'self'")))
})

test('all static HTML uses only approved scripts and styles, including no-JS and 404', () => {
  for (const file of pages) {
    const page = html(file)
    verifyInlinePolicy(page, policy, file)
    assert.doesNotMatch(page, /<[^>]+\s(?:style|on\w+)=/i)
    for (const [, src] of page.matchAll(/<script[^>]*\bsrc="([^"]+)"/g))
      assert.match(src, /^\/assets\/[\w-]+\.js$/)
  }
  assert.throws(() => verifyInlinePolicy('<style>body { color: red }</style>', policy, 'test'), /review/)
})

test('static navigation is local, HTTPS or an email address and new tabs are isolated', () => {
  for (const file of pages) {
    for (const [tag] of html(file).matchAll(/<a\b[^>]*>/g)) {
      const href = tag.match(/\bhref="([^"]+)"/)?.[1]
      assert.ok(href)
      assert.match(href, /^(?:\/(?!\/)|#|mailto:|https:\/\/)/)
      if (href.startsWith('https:')) {
        const url = new URL(href)
        assert.equal(url.username + url.password, '')
      }
      if (tag.includes('target="_blank"')) {
        const rel = tag.match(/\brel="([^"]+)"/)?.[1].split(' ')
        assert.ok(rel?.includes('noopener') && rel.includes('noreferrer'))
      }
    }
  }
})

test('private file markers fail before publishing', async () => {
  for (const name of [
    '.env',
    '.env.local',
    'test/.env.preview',
    'signing.keystore',
    'app.JKS',
    'tools/key.pem',
    'dir/local.properties',
    'settings/.npmrc',
    'service-account.json',
    'backup.p12',
  ])
    assert.ok(privatePath(name), name)
  for (const name of ['robots.txt', 'assets/index.js', 'sitemap.xml', 'dailyplanner/icon.svg'])
    assert.equal(privatePath(name), false)
  assert.ok(privateContent('-----BEGIN ' + 'PRIVATE KEY-----'))
  assert.ok(privateContent('ghp_' + '0'.repeat(36)))
  await checkBuildFiles(resolve(root, 'public'))
  await checkBuildFiles(resolve(root, 'dist'))
})

test('preview applies Vercel security headers on pages, assets, redirects and errors', async (t) => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
  t.after(() => server.close())
  const base = 'http://127.0.0.1:' + server.httpServer.address().port
  const asset = html('index.html').match(/href="(\/assets\/[^"]+\.css)"/)[1]
  for (const [path, status] of [
    ...routes.map(({ path }) => [path, 200]),
    [asset, 200],
    ['/favicon.svg', 200],
    ['/robots.txt', 200],
    [planner.apk, 307],
    ['/ru/projects/dailyplanner?ref=site', 308],
    ['/download/unknown/', 404],
    ['/assets/removed.js', 404],
    ['/unavailable.css', 404],
    ['/missing?src=old', 404],
    ['/en/projects/unknown/', 404],
    ['/ru/old-page.html', 404],
    ['/invalid%ZZ', 404],
  ]) {
    for (const method of ['GET', 'HEAD']) {
      const r = await fetch(base + path, { method, redirect: 'manual' })
      assert.equal(r.status, status, method + ' ' + path)
      for (const [k, v] of Object.entries(headers)) assert.equal(r.headers.get(k), v, k + ' ' + path)
      if (status === 404) {
        assert.equal(r.headers.get('x-robots-tag'), 'noindex, follow')
        assert.equal(r.headers.get('cache-control'), 'no-store')
        assert.match(r.headers.get('content-type'), /text\/html/)
      }
      if (status === 307) assert.equal(r.headers.get('location'), downloadTarget(planner))
      if (status === 308) assert.equal(r.headers.get('location'), '/ru/projects/dailyplanner/?ref=site')
      const text = await r.text()
      if (method === 'HEAD') assert.equal(text, '')
      else if (status === 404) assert.equal(text, html('404.html'))
    }
  }
})
