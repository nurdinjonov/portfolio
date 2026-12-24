import { test, expect } from '@playwright/test'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const sizes = [
  [320, 568],
  [360, 800],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1366, 768],
  [1920, 1080],
  [2560, 1440],
]
const routes = { uz: '/', en: '/en/', ru: '/ru/' }
const failures = new WeakMap()

test.beforeEach(async ({ page }) => {
  const messages = []
  failures.set(page, messages)
  page.on('pageerror', (e) => messages.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) messages.push(r.status() + ' ' + r.url())
  })
  await page.addInitScript(() => {
    window.policyErrors = []
    document.addEventListener('securitypolicyviolation', (e) =>
      window.policyErrors.push(e.effectiveDirective),
    )
  })
})

test.afterEach(async ({ page }) => {
  expect(failures.get(page)).toEqual([])
})

async function ready(page, path, project = false) {
  const response = await page.goto(path)
  expect(response.status()).toBe(200)
  await expect(page.locator(project ? '#sentence:not([readonly])' : '.phone-title')).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  await expect(page.locator('h1')).toHaveCount(1)
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://www.nurdinjonov.uz' + path,
  )
  await expect(page.locator('html')).toHaveAttribute('lang', path.match(/^\/(en|ru)\//)?.[1] ?? 'uz')
  expect(await page.evaluate(() => window.policyErrors)).toEqual([])
}

async function layout(page, width, height) {
  await page.setViewportSize({ width, height })
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  )
  const problems = await page.evaluate(() => {
    const out = []
    const root = document.documentElement
    if (root.scrollWidth > root.clientWidth + 1) out.push(['page', root.scrollWidth, root.clientWidth])
    const visible =
      '.intro h1, .intro .button, .intro .socials, .tech, .email, .project-actions, .planner-links, .planner-links .button, .parser-panel, .planner-install, .planner-lead h1, .mini-timer, .quick'
    for (const el of document.querySelectorAll(visible)) {
      const box = el.getBoundingClientRect()
      if (!box.width) continue
      if (box.left < -1 || box.right > innerWidth + 1 || el.scrollWidth > el.clientWidth + 2)
        out.push([el.className, Math.round(box.left), Math.round(box.right), el.scrollWidth - el.clientWidth])
    }
    return out
  })
  expect(problems, page.url() + ' at ' + width + 'x' + height).toEqual([])
}

for (const [lang, home] of Object.entries(routes)) {
  const project = home + 'projects/dailyplanner/'
  test(lang + ' | eight viewports, portrait and landscape', async ({ page }) => {
    for (const path of [home, project]) {
      await ready(page, path, path === project)
      for (const [w, h] of sizes) await layout(page, w, h)
      for (const [w, h] of sizes.slice(0, 5)) await layout(page, h, w)
    }
  })
  test(lang + ' | task, timer, gallery and project parser', async ({ page }) => {
    await ready(page, home)
    const input = page.locator('#quick-task')
    await input.fill('Tomorrow 17:25 Test #PDP !high')
    await input.press('Enter')
    await expect(page.locator('.receipt small')).toContainText('17:25')
    await expect(page.locator('.task.inserted')).toContainText('Test')
    await page.locator('.tabbar button').nth(2).click()
    await expect(page.getByRole('timer')).toHaveText('25:00')
    await page.locator('.focus-view .modes button').first().click()
    await page.locator('.shot.pos-0').click()
    await expect(page.locator('dialog img')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('dialog')).toHaveCount(0)
    await page.locator('.product h3 a').click()
    await expect(page).toHaveURL(new URL(project, page.url()).href)
    await page.locator('#sentence').fill('Ertaga 18:45 da Dars #PDP !yuqori')
    await expect(page.locator('.parser-panel dd').first()).toHaveText('Dars')
    await expect(page.locator('.parser-panel dd').nth(1)).toContainText('18:45')
    await page.locator('#sentence').fill('25:70 Issue')
    await expect(page.getByRole('alert')).toBeVisible()
    await page.locator('.parser-tools button').click()
    await expect(page.getByRole('alert')).toBeHidden()
    await expect(page.locator('.install-qr')).toHaveAttribute('href', '/download/dailyplanner/')
    await expect(page.locator('.planner-lead [download]')).toHaveAttribute('href', '/download/dailyplanner/')
    expect(await page.evaluate(() => window.policyErrors)).toEqual([])
  })
}

test('accessible names, landmarks and contrast', async ({ page }) => {
  await page.addInitScript({ path: require.resolve('axe-core/axe.min.js') })
  for (const home of Object.values(routes)) {
    for (const path of [home, home + 'projects/dailyplanner/']) {
      await ready(page, path, path !== home)
      const violations = await page.evaluate(async () =>
        (await window.axe.run(document, { resultTypes: ['violations'] })).violations.map((v) => [
          v.id,
          v.nodes.map((n) => n.target),
        ]),
      )
      expect(violations, path).toEqual([])
    }
  }
})

test.describe('static alternative', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 360, height: 800 } })
  test('menu, gallery, architecture and download without JS', async ({ page }) => {
    await page.goto('/')
    await page.locator('.fallback-menu summary').click()
    await page.locator('.mobile-nav a[href="#projects"]').click()
    await expect(page.locator('.deck a[href$=".jpg"]')).toHaveCount(3)
    await page.locator('details.architecture summary').click()
    await expect(page.locator('.layers')).toBeVisible()
    await page.goto('/projects/dailyplanner/')
    await expect(page.locator('.planner-lead [download]')).toBeVisible()
    await expect(page.locator('.parser-panel dd').first()).not.toBeEmpty()
  })
})

test('mobile menu supports keyboard navigation and returns focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await ready(page, '/')
  const button = page.locator('.hamburger')
  await button.press('Enter')
  await page.keyboard.press('Tab')
  await expect(page.locator('.mobile-nav a[href="#projects"]')).toBeFocused()
  await page.keyboard.press('ArrowUp')
  await expect(page.locator('.mobile-nav a[href="#contact"]')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(button).toBeFocused()
  await expect(button).toHaveAttribute('aria-expanded', 'false')
  await button.press('ArrowDown')
  await expect(page.locator('.mobile-nav a[href="#projects"]')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(button).toBeFocused()
})
