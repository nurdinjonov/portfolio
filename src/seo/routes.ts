import type { Language } from '../locales/index.ts'

export const site = 'https://www.nurdinjonov.uz'
export const paths = { uz: '/', en: '/en/', ru: '/ru/' } as const
export const locales = Object.keys(paths) as Language[]
export const projectPaths = { uz: '/projects/dailyplanner/', en: '/en/projects/dailyplanner/', ru: '/ru/projects/dailyplanner/' } as const
export const routes = [paths, projectPaths].flatMap((urls) =>
  locales.map((lang) => ({ lang, urls, path: urls[lang], project: urls === projectPaths })),
)
export type Route = (typeof routes)[number]

export function routeAt(path: string) {
  const normalized = path.replace(/\/index\.html$/, '/')
  return routes.find((r) => r.path === normalized || r.path === normalized + '/')
}
