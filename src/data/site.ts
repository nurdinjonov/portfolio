import { links, planner } from './projects.ts'
import { translations, type Language } from './translations.ts'

export const site = 'https://nurdinjonov.uz'
export const paths = { uz: '/', en: '/en/', ru: '/ru/' } as const
export const locales = Object.keys(paths) as Language[]
export const author = 'Xojiakbar Nurdinjonov'
export const cover = site + '/portfolio-preview.png'
const summary = {
  uz: 'Xojiakbar Nurdinjonov — Toshkentdagi C# va .NET dasturchisi. Mobil ilovalar va backend loyihalari bilan tanishing, Android uchun DailyPlanner’ni sinab ko‘ring.',
  en: 'Xojiakbar Nurdinjonov is a C# and .NET developer in Tashkent. Explore mobile and backend work and try the interactive demo of DailyPlanner for Android.',
  ru: 'Хожиакбар Нурдинжонов — разработчик C# и .NET из Ташкента. Мобильные приложения, бэкенд и интерактивная демоверсия DailyPlanner для Android.',
}
const alt = {
  uz: 'Xojiakbar Nurdinjonov, C# va .NET dasturchisi. DailyPlanner ilovasidagi kunlik rejalar.',
  en: 'Xojiakbar Nurdinjonov, C# and .NET developer. Daily tasks in the DailyPlanner app.',
  ru: 'Хожиакбар Нурдинжонов, разработчик C# и .NET. Список задач в приложении DailyPlanner.',
}
export function languageAt(path: string): Language {
  const route = path.replace(/\/index\.html$/, '/')
  return locales.find((lang) => paths[lang] === route || paths[lang] === route + '/') ?? 'uz'
}
export function metadata(lang: Language) {
  const t = translations[lang]
  const title = author + ' | ' + t.role
  const url = site + paths[lang]
  const description = summary[lang]
  const profileId = site + '/#person'
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': site + '/#website', name: author, url: site + '/', inLanguage: locales },
      {
        '@type': 'ProfilePage',
        '@id': url + '#profile',
        url,
        name: title,
        description,
        inLanguage: lang,
        isPartOf: { '@id': site + '/#website' },
        mainEntity: { '@id': profileId },
        primaryImageOfPage: { '@type': 'ImageObject', url: cover, width: 1200, height: 630 },
      },
      {
        '@type': 'Person',
        '@id': profileId,
        name: author,
        alternateName: 'nurdinjonov',
        url: site + '/',
        jobTitle: t.role,
        description: t.intro,
        sameAs: [links.linkedin, links.github, links.telegram, links.instagram],
        knowsAbout: ['C#', '.NET', '.NET MAUI', 'Android', 'SQLite', 'React', 'TypeScript'],
      },
      {
        '@type': 'SoftwareApplication',
        '@id': site + '/#dailyplanner',
        name: planner.name,
        softwareVersion: planner.version,
        description: t.projectDesc,
        operatingSystem: 'Android',
        applicationCategory: 'ProductivityApplication',
        author: { '@id': profileId },
        url: url + '#projects',
        downloadUrl: site + planner.apk,
        screenshot: planner.images.map((image) => site + '/dailyplanner/' + image + '.jpg'),
      },
    ],
  }
  const og = {
    'og:title': title,
    'og:description': description,
    'og:type': 'website',
    'og:site_name': author,
    'og:url': url,
    'og:locale': t.locale.replace('-', '_'),
    'og:image': cover,
    'og:image:secure_url': cover,
    'og:image:type': 'image/png',
    'og:image:width': '1200',
    'og:image:height': '630',
    'og:image:alt': alt[lang],
  }
  const meta = {
    description,
    author,
    robots: 'index, follow, max-image-preview:large',
    'twitter:card': 'summary_large_image',
    'twitter:title': title,
    'twitter:description': description,
    'twitter:image': cover,
    'twitter:image:alt': alt[lang],
  }
  return { title, url, og, meta, data }
}
