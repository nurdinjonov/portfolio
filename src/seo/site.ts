import { author, links } from '../data/profile.ts'
import { planner, screenshotBase } from '../data/projects.ts'
import { translations, type Language } from '../locales/index.ts'

export const site = 'https://www.nurdinjonov.uz'
export const paths = { uz: '/', en: '/en/', ru: '/ru/' } as const
export const locales = Object.keys(paths) as Language[]
export const projectPaths = { uz: '/projects/dailyplanner/', en: '/en/projects/dailyplanner/', ru: '/ru/projects/dailyplanner/' } as const
export const routes = [paths, projectPaths].flatMap((urls) =>
  locales.map((lang) => ({ lang, urls, path: urls[lang], project: urls === projectPaths })),
)
export type Route = (typeof routes)[number]
export { author }
export const russianName = 'Хожиакбар Нурдинжонов'
export const cover = site + '/portfolio-preview.png'
export const projectCover = site + '/dailyplanner/preview.png'
export const apkUrl = site + planner.apk

export function authorName(lang: Language) {
  return lang === 'ru' ? russianName : author
}

export function routeAt(path: string) {
  const normalized = path.replace(/\/index\.html$/, '/')
  return routes.find((r) => r.path === normalized || r.path === normalized + '/')
}

export function languageAt(path: string): Language {
  return routeAt(path)?.lang ?? 'uz'
}

export function metadata(lang: Language, project = false) {
  const t = translations[lang]
  const image = project ? projectCover : cover
  const alt = project ? planner.name + ' · Android · ' + t.imageAlt[0] : t.seo.alt
  const title = project ? t.seo.projectTitle : t.seo.title
  const url = site + (project ? projectPaths : paths)[lang]
  const description = project ? authorName(lang) + ' ' + t.seo.projectText : t.seo.summary
  const profileId = site + '/#person'
  const appId = site + '/#dailyplanner'
  const breadcrumb = {
    '@type': 'BreadcrumbList',
    '@id': url + '#breadcrumb',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: t.home, item: site + paths[lang] },
      { '@type': 'ListItem', position: 2, name: planner.name, item: url },
    ],
  }
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': site + '/#website', name: author, url: site + '/', inLanguage: locales },
      {
        '@type': project ? 'WebPage' : 'ProfilePage',
        '@id': url + (project ? '#page' : '#profile'),
        url,
        name: title,
        description,
        inLanguage: lang,
        isPartOf: { '@id': site + '/#website' },
        mainEntity: { '@id': project ? appId : profileId },
        ...(project ? { breadcrumb: { '@id': breadcrumb['@id'] } } : { mentions: { '@id': appId } }),
        primaryImageOfPage: { '@type': 'ImageObject', url: image, width: 1200, height: 630 },
      },
      {
        '@type': 'Person',
        '@id': profileId,
        name: author,
        givenName: 'Xojiakbar',
        familyName: 'Nurdinjonov',
        alternateName: [russianName, 'nurdinjonov'],
        url: site + '/',
        jobTitle: t.role,
        description: t.story,
        homeLocation: { '@type': 'City', name: t.city, containedInPlace: { '@type': 'Country', name: 'Uzbekistan' } },
        affiliation: { '@type': 'CollegeOrUniversity', name: 'PDP University' },
        sameAs: [links.github, links.linkedin, links.telegram],
        knowsAbout: ['C#', '.NET', '.NET MAUI', 'Android', 'SQLite', 'React', 'TypeScript'],
      },
      {
        '@type': 'SoftwareApplication',
        '@id': appId,
        alternateName: planner.shortName,
        name: planner.name,
        softwareVersion: planner.version,
        fileSize: planner.fileSizeMiB + ' MiB',
        image: site + screenshotBase('tasks') + '.jpg',
        installUrl: apkUrl,
        description: t.projectDesc,
        operatingSystem: 'Android',
        applicationCategory: 'ProductivityApplication',
        author: { '@id': profileId },
        url: site + projectPaths[lang],
        featureList: t.highlights,
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: 0, priceCurrency: 'UZS', url: site + projectPaths[lang] },
        downloadUrl: apkUrl,
        screenshot: planner.images.map((image) => site + screenshotBase(image) + '.jpg'),
      },
      ...(project ? [breadcrumb] : []),
    ],
  }
  const og = {
    'og:title': title,
    'og:description': description,
    'og:type': 'website',
    'og:site_name': author,
    'og:url': url,
    'og:locale': t.locale.replace('-', '_'),
    'og:image': image,
    'og:image:secure_url': image,
    'og:image:type': 'image/png',
    'og:image:width': '1200',
    'og:image:height': '630',
    'og:image:alt': alt,
  }
  const meta = {
    description,
    author,
    robots: 'index, follow, max-image-preview:large',
    'twitter:card': 'summary_large_image',
    'twitter:title': title,
    'twitter:description': description,
    'twitter:image': image,
    'twitter:image:alt': alt,
  }
  return { title, url, og, meta, data }
}
