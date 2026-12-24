import { portfolioRepo } from './profile.ts'
import { apkFileName, planner } from './projects.ts'

export type Release = {
  version: string
  code: number
  sha256: string
  bytes: number
  archiveCommit?: string
  previous?: Release[]
}

export function releaseUrl(version: string) {
  const tag = 'v' + version
  return planner.repo + '/releases/download/' + tag + '/' + apkFileName(version)
}

export function downloadTarget(record: Release) {
  if (
    !/^\d+\.\d+\.\d+$/.test(record.version) ||
    !/^[a-f0-9]{64}$/.test(record.sha256) ||
    !Number.isSafeInteger(record.code) ||
    record.code < 1 ||
    !Number.isSafeInteger(record.bytes) ||
    record.bytes < 1
  ) {
    throw new Error('Invalid Android release metadata')
  }
  // The first migration can use a verified immutable snapshot until the GitHub release is public.
  if (record.archiveCommit !== undefined) {
    if (!/^[a-f0-9]{40}$/.test(record.archiveCommit)) throw new Error('Invalid archive commit')
    return portfolioRepo + '/raw/' + record.archiveCommit + '/public/DailyPlanner.apk'
  }
  return releaseUrl(record.version)
}

export function downloadPaths(version: string) {
  const versioned = planner.apk + 'v' + version + '/'
  return [planner.apk, planner.apk.slice(0, -1), '/DailyPlanner.apk', versioned, versioned.slice(0, -1)]
}

export function redirects(record: Release) {
  // Older releases keep their versioned links, never the three floating aliases.
  return [record, ...(record.previous ?? [])].flatMap((entry, index) => {
    const destination = downloadTarget(entry)
    const paths = downloadPaths(entry.version)
    return (index === 0 ? paths : paths.slice(-2)).map((source) => ({
      source,
      destination,
      permanent: false,
    }))
  })
}
