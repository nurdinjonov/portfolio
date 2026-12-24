import { expect, test } from '@playwright/test'

const site = 'https://www.nurdinjonov.uz'
const privateText = 'private-example-4789'

// Exercise the production origin with the local build. Never send test traffic to Vercel.
async function intercept(page, baseURL) {
  const actions = []
  const scripts = []
  await page.route('**/*', async (route) => {
    const req = route.request()
    const url = new URL(req.url())
    if (url.origin !== site) return route.abort()
    if (url.pathname.startsWith('/_vercel/')) {
      scripts.push(url.pathname)
      return route.fulfill({ contentType: 'application/javascript', body: '' })
    }
    if (url.pathname.startsWith('/activity/')) {
      actions.push([req.method(), req.url().slice(site.length), req.postData(), req.headers().referer, req.headers().cookie])
    }
    // Do not forward the public Host header to the loopback-only preview server.
    const response = await page.request.get(baseURL + url.pathname, { maxRedirects: 0 })
    expect(response.status(), url.pathname).toBe(200)
    return route.fulfill({ response })
  })
  return { actions, scripts }
}

test('public page metrics exclude private URL parts and non-portfolio paths', async ({ page, baseURL }) => {
  const { scripts, actions } = await intercept(page, baseURL)
  await page.goto(site + '/ru/?q=' + privateText + '#demo')
  await expect.poll(() => [...scripts].sort()).toEqual(['/_vercel/insights/script.js', '/_vercel/speed-insights/script.js'])
  const urls = await page.evaluate(() =>
    [window.vaq, window.siq].map((queue) => {
      const filter = queue.find(([key]) => key === 'beforeSend')[1]
      return [location.href, '/en/projects/dailyplanner/?id=xx', '/hidden', 'https://example.org/'].map(
        (url) => filter({ url })?.url ?? null,
      )
    }),
  )
  for (const result of urls) expect(result).toEqual([site + '/ru/', site + '/en/projects/dailyplanner/', null, null])
  expect(actions).toEqual([])
})

test('single demo use per document and fixed, cookieless click counters', async ({ page, baseURL, context }) => {
  const { actions } = await intercept(page, baseURL)
  await context.addCookies([{ url: site, name: 'example', value: privateText }])
  await page.goto(site + '/?q=' + privateText)
  await page.locator('#quick-task').fill(privateText)
  await page.locator('#quick-task').press('Enter')
  await page.locator('.tabbar button').nth(1).click()
  await page.evaluate(() => {
    document.addEventListener('click', (event) => event.preventDefault())
    const cv = document.createElement('a')
    cv.href = '/assets/test.pdf'
    cv.download = 'Xojiakbar-Nurdinjonov-CV.pdf'
    cv.textContent = 'CV test'
    document.body.append(cv)
    document.querySelector('a[href^="https://github.com/"]').click()
  })
  for (const selector of ['a[href^="https://github.com/"]', 'a[href^="https://t.me/"]', 'a[download$=".apk"]', 'a[download$=".pdf"]']) {
    await page.locator(selector + ':visible').first().click()
  }
  await expect.poll(() => actions.length).toBe(5)
  await page.goto(site + '/en/projects/dailyplanner/')
  await page.locator('#sentence').fill(privateText)
  await page.locator('#sentence').fill('next ' + privateText)
  await expect.poll(() => actions.length).toBe(6)
  expect(actions).toEqual(['demo', 'github', 'telegram', 'apk', 'cv', 'demo'].map(
    (name) => ['GET', '/activity/' + name + '.txt', null, undefined, undefined],
  ))
})

test('preview, Do Not Track and Global Privacy Control suppress telemetry', async ({ page, baseURL }) => {
  const { actions, scripts } = await intercept(page, baseURL)
  await page.goto(site + '/projects/dailyplanner/')
  await page.locator('#sentence').fill('one')
  await expect.poll(() => actions.length).toBe(1)
  actions.length = scripts.length = 0
  await page.addInitScript(() => {
    if (location.search === '?dnt') Object.defineProperty(navigator, 'doNotTrack', { value: '1' })
    if (location.search === '?gpc') Object.defineProperty(navigator, 'globalPrivacyControl', { value: true })
  })
  for (const suffix of ['?dnt', '?gpc']) {
    await page.goto(site + '/projects/dailyplanner/' + suffix)
    await page.locator('#sentence').fill(privateText)
  }
  await page.unrouteAll({ behavior: 'wait' })
  const local = []
  page.on('request', (request) => { if (/\/(activity|_vercel)\//.test(request.url())) local.push(request.url()) })
  await page.goto('/projects/dailyplanner/')
  await page.locator('#sentence').fill(privateText)
  expect([...actions, ...scripts, ...local]).toEqual([])
})
