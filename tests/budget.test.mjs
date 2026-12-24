import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { test } from 'node:test'
import { gzipSync } from 'node:zlib'

const files = readdirSync('dist', { recursive: true })
for (const [extension, limit] of [
  ['js', 140000],
  ['css', 22000],
  ['html', 20000],
]) {
  test(extension + ' gzip budget', (t) => {
    const matches = files.filter((file) => file.endsWith('.' + extension))
    assert.ok(matches.length > 0, 'Build before checking ' + extension)
    const sizes = matches.map((file) => gzipSync(readFileSync('dist/' + file)).length)
    // Only one HTML document is requested per navigation.
    const bytes = extension === 'html' ? Math.max(...sizes) : sizes.reduce((sum, n) => sum + n, 0)
    t.diagnostic(bytes + ' / ' + limit + ' bytes')
    assert.ok(bytes <= limit, extension + ' exceeded budget by ' + (bytes - limit) + ' bytes')
  })
}
