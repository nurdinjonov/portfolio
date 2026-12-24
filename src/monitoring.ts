import { inject } from '@vercel/analytics'
import { injectSpeedInsights } from '@vercel/speed-insights'
import { activityPaths } from './data/activity'
import { links } from './data/profile'
import { routeAt, site } from './seo/routes'

// Restrict both SDKs to canonical, public routes. Never forward search or fragment data.
function publicPage<T extends { url: string }>(event: T) {
  const url = new URL(event.url, site)
  const route = routeAt(url.pathname)
  return url.origin === site && route ? { ...event, url: site + route.path } : null
}

type Activity = keyof typeof activityPaths

function actionFor(link: HTMLAnchorElement): Activity | undefined {
  if (link.origin === site) {
    if (link.pathname === '/download/dailyplanner/') return 'apk'
    if (link.download === 'Xojiakbar-Nurdinjonov-CV.pdf') return 'cv'
  }
  if (link.origin === 'https://github.com') return 'github'
  if (link.href === links.telegram) return 'telegram'
  return undefined
}

function start() {
  // Count requests per static route in Vercel Observability, separate from page views.
  function record(action: Activity) {
    void fetch(activityPaths[action], {
      cache: 'no-store',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      keepalive: true,
    }).catch(() => {
      // Offline or blocked metrics must not interfere with navigation.
    })
  }

  let usedDemo = false
  function interact(event: Event) {
    const target = event.target
    if (!event.isTrusted || !(target instanceof Element)) return
    if (event instanceof MouseEvent && event.button !== (event.type === 'auxclick' ? 1 : 0)) return
    const link = target.closest('a')
    if (link && event.type !== 'input') {
      const action = actionFor(link)
      if (action) record(action)
      return
    }
    if (usedDemo || event.type === 'auxclick') return
    const demo = event.type === 'input'
      ? target.matches('#quick-task, .parser-panel textarea')
      : target.closest('#demo button, .parser-panel button')
    if (demo) {
      usedDemo = true
      record('demo')
    }
  }

  document.addEventListener('click', interact, true)
  document.addEventListener('auxclick', interact, true)
  document.addEventListener('input', interact, true)
  inject({ mode: 'production', beforeSend: publicPage })
  injectSpeedInsights({ beforeSend: publicPage })
}

if (
  import.meta.env.PROD &&
  location.origin === site &&
  routeAt(location.pathname) &&
  navigator.doNotTrack !== '1' &&
  !('globalPrivacyControl' in navigator && navigator.globalPrivacyControl === true)
) {
  start()
}
