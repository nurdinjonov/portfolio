import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react'
import { translations, type Language } from '../locales/index'
import { languageAt, metadata, paths } from '../seo/site'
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
  // A direct link (including /) always selects its own language.
  const [lang, choose] = useState(initialLanguage)
  function setLang(next: Language) {
    if (next === lang) return
    history.pushState(null, '', paths[next] + location.search + location.hash)
    choose(next)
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
    updateHead(lang)
  }, [lang, ready])
  return (
    <LanguageContext.Provider value={{ lang, setLang, t: translations[lang], ready }}>
      {children}
    </LanguageContext.Provider>
  )
}
