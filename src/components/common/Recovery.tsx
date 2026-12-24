import { languageAt, projectPaths } from '../../seo/site'
import { translations } from '../../locales'
import { links } from '../../data/profile'

// Recovery must work even if the application context itself could not mount.
export function Recovery() {
  const lang = languageAt(location.pathname)
  const t = translations[lang]
  return (
    <main className="wrap recovery">
      <h1>{t.pageError}</h1>
      <div className="actions">
        <button type="button" className="button primary" onClick={() => location.reload()}>
          {t.retry}
        </button>
        <a href={projectPaths[lang]} className="button">
          DailyPlanner
        </a>
        <a href={'mailto:' + links.email} className="button">
          {t.contact}
        </a>
      </div>
    </main>
  )
}
