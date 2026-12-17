import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react'
import { translations, type Language } from '../data/translations'
import { languageAt, metadata, paths } from '../data/site'
import { LanguageContext } from './language'

const subscribe = () => () => {}
function updateHead(lang: Language) {
  const { title, url, meta, og, data } = metadata(lang)
  document.documentElement.lang = lang
  document.title = title
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', url)
  for (const [key, value] of Object.entries({ ...meta, ...og })) {
    document
      .querySelector('meta[' + (key.startsWith('og:') ? 'property' : 'name') + '="' + key + '"]')
      ?.setAttribute('content', value)
  }
  const schema = document.getElementById('profile-schema')
  if (schema) schema.textContent = JSON.stringify(data)
}

export function AppProvider({
  initialLanguage,
  children,
}: {
  initialLanguage: Language
  children: ReactNode
}) {
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )
  const [selected, choose] = useState<Language>(() => {
    if (typeof window !== 'undefined' && location.pathname === '/') {
      try {
        const saved = localStorage.getItem('portfolio_lang')
        if (saved === 'en' || saved === 'ru') return saved
      } catch {
        /* The page also works without storage. */
      }
    }
    return initialLanguage
  })
  const lang = ready ? selected : initialLanguage
  function setLang(next: Language) {
    if (next !== lang) history.pushState(null, '', paths[next] + location.search + location.hash)
    choose(next)
    try {
      localStorage.setItem('portfolio_lang', next)
    } catch {
      /* Storage is optional. */
    }
  }
  useEffect(() => {
    function restore() {
      choose(languageAt(location.pathname))
    }
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])
  useEffect(() => {
    if (!ready) return
    if (location.pathname === '/' && lang !== 'uz') {
      history.replaceState(null, '', paths[lang] + location.search + location.hash)
    }
    updateHead(lang)
  }, [lang, ready])
  return (
    <LanguageContext.Provider value={{ lang, setLang, t: translations[lang], ready }}>
      {children}
    </LanguageContext.Provider>
  )
}
