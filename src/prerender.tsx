import { renderToString } from 'react-dom/server'
import type { Language } from './data/translations'
import App from './App'

export function render(language: Language) {
  return renderToString(<App initialLanguage={language} />)
}
