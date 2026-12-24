import type { Language } from '../locales/index.ts'
import release from './release.json' with { type: 'json' }
import { links } from './profile.ts'

const shortName = 'DailyPlanner'
export const screens = [
  { index: 0, key: 'tasks' },
  { index: 1, key: 'stats' },
  { index: 2, key: 'profile' },
] as const
export type ScreenIndex = (typeof screens)[number]['index']

const assetPath = '/dailyplanner/'
export function screenshotBase(key: (typeof screens)[number]['key']) {
  return assetPath + key
}
export function apkFileName(version: string) {
  return shortName + '-v' + version + '.apk'
}

export const planner = {
  id: 'dailyplanner',
  kind: 'dailyplanner' as const,
  icon: assetPath + 'icon.svg',
  fileSizeMiB: (release.bytes / 1024 ** 2).toFixed(2),
  shortName,
  name: shortName + ' & Focus',
  ...release,
  apk: '/download/dailyplanner/',
  repo: links.github + '/dailyPlanner',
  widths: [320, 480, 640, 960],
  images: screens.map((screen) => screen.key),
  layers: ['.NET MAUI · XAML · MVVM', 'C# · NaturalInputParser', 'SQLite WAL · AlarmManager'],
  tech: ['C#', '.NET 10 MAUI', 'SQLite', 'MVVM'],
}

export interface LinkedProject {
  kind: 'link'
  id: string
  name: string
  url: string
  description: Record<Language, string>
  tech: readonly string[]
  repo?: string
}

export type Project = typeof planner | LinkedProject
export const projects: readonly Project[] = [planner]
