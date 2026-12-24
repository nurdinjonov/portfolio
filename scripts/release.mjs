import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { isDeepStrictEqual } from 'node:util'
import { downloadTarget, redirects } from '../src/data/download.ts'

const current = new URL('../src/data/release.json', import.meta.url)
const config = new URL('../vercel.json', import.meta.url)
const load = async (path) => JSON.parse(await readFile(path, 'utf8'))
const save = (path, data) => writeFile(path, JSON.stringify(data, null, 2) + '\n')
const active = await load(current)
const vercel = await load(config)
const [, , action, manifest] = process.argv
if (action && (action !== '--activate' || !manifest)) throw new Error('Usage: npm run release:activate -- <verified.json>')

const record = manifest ? await load(manifest) : active
if (manifest) {
  if (!isDeepStrictEqual(Object.keys(record).sort(), ['bytes', 'code', 'sha256', 'version'])) {
    throw new Error('Use the manifest produced by Release-DailyPlanner.ps1')
  }
  const { previous = [], ...currentRelease } = active
  if (previous.some((item) => item.version === record.version)) throw new Error('Version already published')
  const sameVersion = record.version === active.version
  if (sameVersion ? record.code !== active.code || record.bytes !== active.bytes || record.sha256 !== active.sha256 : record.code <= active.code) {
    throw new Error('Refusing to replace an existing version or downgrade the application')
  }
  if (!sameVersion) previous.unshift(currentRelease)
  if (previous.length) record.previous = previous
} else if (!isDeepStrictEqual(vercel.redirects, redirects(active))) {
  throw new Error('Release metadata and Vercel redirects disagree')
}

// Fetch the actual public bytes. A 200 HTML error page or a stale asset cannot pass.
const url = downloadTarget(record)
const res = await fetch(url, { signal: AbortSignal.timeout(120000) })
if (res.status !== 200 || !res.body || new URL(res.url).protocol !== 'https:') {
  await res.body?.cancel()
  console.error('Download failed: HTTP ' + res.status + ' at ' + url)
  process.exitCode = 1
} else {
  await verifyAndActivate()
}

async function verifyAndActivate() {
  const hash = createHash('sha256')
  let bytes = 0
  for await (const chunk of res.body) {
    bytes += chunk.length
    if (bytes > record.bytes) throw new Error('Unexpected APK size')
    hash.update(chunk)
  }
  if (bytes !== record.bytes || hash.digest('hex') !== record.sha256) throw new Error('APK integrity check failed')
  if (manifest) {
    await save(config, { ...vercel, redirects: redirects(record) })
    await save(current, record)
  }
  console.log('Verified', url, bytes, record.sha256)
}
