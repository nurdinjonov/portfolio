import { renderToStaticMarkup, renderToString } from 'react-dom/server'
import type { Language } from './locales/index'
import App from './App'
import { DailyPlannerPage } from './pages/DailyPlannerPage'

export function render(language: Language, project: boolean) {
  if (project) return renderToStaticMarkup(<DailyPlannerPage lang={language} />)
  return renderToString(<App initialLanguage={language} />)
}
