import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, lstatSync } from 'node:fs'
import { basename } from 'node:path'
import { privatePath, privateContent } from './security.ts'

// Report paths only. Do not log matched text or put it into build reports.
const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], {
  encoding: 'utf8',
})
  .split('\0')
  .filter((name) => name && existsSync(name))
for (const name of files) {
  const info = lstatSync(name)
  if (
    !info.isFile() ||
    /\.(?:apk|apks|idsig|aab)$/i.test(name) ||
    (privatePath(name) && basename(name) !== '.env.example') ||
    (info.size < 2_000_000 &&
      !/\.(?:avif|webp|png|jpe?g|pdf|woff2?)$/i.test(name) &&
      privateContent(readFileSync(name, 'utf8')))
  ) {
    console.error('Review before commit:', name)
    process.exitCode = 1
  }
}
console.log('Checked working tree paths:', files.length)
