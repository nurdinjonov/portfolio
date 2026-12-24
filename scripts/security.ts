import { createHash } from 'node:crypto'
import { lstat, readFile, readdir } from 'node:fs/promises'
import { resolve } from 'node:path'

type Config = { headers: { source: string; headers: { key: string; value: string }[] }[] }

export function securityHeaders(config: Config) {
  const common = config.headers.find((rule) => rule.source === '/(.*)')
  if (!common) throw new Error('Missing site-wide response headers')
  return Object.fromEntries(common.headers.map(({ key, value }) => [key, value]))
}

// The browser normalizes HTML line endings before checking the inline content hash.
export function verifyInlinePolicy(html: string, policy: string, file: string) {
  const directives = policy.split(';').map((part) => part.trim().split(/\s+/))
  for (const [, tag, attrs, body] of html.matchAll(/<(script|style)\b([^>]*)>([\s\S]*?)<\/\1>/gi)) {
    if (!tag || !body || (tag === 'script' && /\btype="application\/ld\+json"/.test(attrs ?? ''))) continue
    const digest = createHash('sha256').update(body.replace(/\r\n?/g, '\n')).digest('base64')
    const name = tag + '-src'
    if (!directives.find(([key]) => key === name)?.includes("'sha256-" + digest + "'")) {
      throw new Error(
        file + ': review the changed ' + tag + ' before updating vercel.json ' + name + ' sha256-' + digest,
      )
    }
  }
}

export function privatePath(file: string) {
  return file
    .split(/[/\\]/)
    .some(
      (part) =>
        /^(?:\.git|\.vercel|\.npmrc|\.netrc|\.env(?:\..*)?|id_(?:dsa|rsa|ecdsa|ed25519).*|(?:service-account.*|google-services|credentials)\.json|(?:local|keystore)\.properties|secrets?\..*|.*\.env\..*|credentials\..*)$/i.test(
          part,
        ) ||
        /\.(?:jks|keystore|key|p8|pk8|pfx|p12|pem|der|keychain|keychain-db|cert|crt|env|kdbx|mobileprovision|credentials\.json)$/i.test(
          part,
        ),
    )
}

export function privateContent(text: string) {
  return /-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----|(?:gh[pousr]_|github_pat_)[a-zA-Z0-9_]{30,}|AKIA[A-Z0-9]{16}|AIza[0-9A-Za-z_-]{35}|npm_[A-Za-z0-9]{36}|sk-(?:proj-)?[A-Za-z0-9_-]{32,}/.test(
    text,
  )
}

export async function checkBuildFiles(dir: string) {
  const files = await readdir(dir, { recursive: true })
  for (const name of files) {
    const path = resolve(dir, name)
    const info = await lstat(path)
    if (info.isSymbolicLink() || privatePath(name) || /\.(?:apk|aab|apks|idsig|map)$/i.test(name)) {
      throw new Error('Unexpected file in ' + dir + ': ' + name)
    }
    if (
      info.isFile() &&
      /\.(?:js|mjs|html|css|json|txt|svg|xml|ya?ml|md|webmanifest)$/i.test(name) &&
      privateContent(await readFile(path, 'utf8'))
    ) {
      throw new Error('Review possible private data in ' + name)
    }
  }
}
