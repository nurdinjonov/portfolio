import { createContext, useContext } from 'react'
import { translations, type Language, type Translations } from '../data/translations'

export const LanguageContext = createContext<{
  ready: boolean
  lang: Language
  setLang: (lang: Language) => void
  t: Translations
}>({ ready: false, lang: 'uz', t: translations.uz, setLang: () => {} })
export const useApp = () => useContext(LanguageContext)
